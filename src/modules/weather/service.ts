import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getEnv, isDatabaseConfigured } from "@/lib/env";
import { NotFoundError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { NEPAL_77_DISTRICTS, NepalDistrictSeed } from "./districts-data";
import { getWeatherProvider, WeatherProvider, WeatherReading } from "./provider";

export interface DistrictWeatherResult {
  district: {
    code: string;
    nameEn: string;
    nameNe: string;
    provinceNumber: number;
    provinceEn: string;
    provinceNe: string;
    headquartersEn: string;
    latitude: number;
    longitude: number;
  };
  weather: {
    provider: string;
    temperatureC: number;
    feelsLikeC: number | null;
    humidity: number | null;
    windSpeedKmh: number | null;
    precipitationMm: number | null;
    weatherCode: number;
    conditionEn: string;
    conditionNe: string;
    isDay: boolean;
    fetchedAt: string;
    expiresAt: string;
    stale: boolean;
  } | null;
  available: boolean;
  source: "db_cache" | "memory_cache" | "live" | "stale_fallback" | "unavailable";
}

interface MemoryCacheEntry {
  reading: WeatherReading;
  fetchedAt: Date;
  expiresAt: Date;
}

const memoryCache = new Map<string, MemoryCacheEntry>();
const inflightRequests = new Map<string, Promise<WeatherReading>>();

export function resetWeatherMemoryCache() {
  memoryCache.clear();
  inflightRequests.clear();
}

export async function listWeatherDistricts(): Promise<NepalDistrictSeed[]> {
  if (isDatabaseConfigured()) {
    try {
      const rows = await prisma.weatherDistrict.findMany({
        where: { isActive: true },
        orderBy: [{ provinceNumber: "asc" }, { nameEn: "asc" }],
      });
      if (rows.length > 0) {
        return rows.map((r) => ({
          code: r.code,
          nameEn: r.nameEn,
          nameNe: r.nameNe,
          provinceNumber: r.provinceNumber,
          provinceEn: r.provinceEn,
          provinceNe: r.provinceNe,
          headquartersEn: r.headquartersEn,
          latitude: r.latitude,
          longitude: r.longitude,
          isDefault: r.isDefault,
        }));
      }
    } catch {
      // Fallback to static authoritative 77-district dataset if DB is unavailable
    }
  }
  return [...NEPAL_77_DISTRICTS];
}

async function fetchWithDeduplication(
  code: string,
  lat: number,
  lon: number,
  provider: WeatherProvider
): Promise<WeatherReading> {
  const existing = inflightRequests.get(code);
  if (existing) return existing;

  const promise = provider.fetchCurrent(lat, lon).finally(() => {
    inflightRequests.delete(code);
  });
  inflightRequests.set(code, promise);
  return promise;
}

export async function getDistrictWeather(
  districtCode: string,
  options: { provider?: WeatherProvider; ttlMinutes?: number; forceRefresh?: boolean } = {}
): Promise<DistrictWeatherResult> {
  const code = districtCode.trim().toLowerCase();
  const ttlMinutes = options.ttlMinutes ?? getEnv().WEATHER_CACHE_TTL_MINUTES;
  const provider = options.provider ?? getWeatherProvider();
  const now = new Date();

  // Resolve district (DB first, then authoritative 77-district dataset)
  let dbDistrict: {
    id: string;
    code: string;
    nameEn: string;
    nameNe: string;
    provinceNumber: number;
    provinceEn: string;
    provinceNe: string;
    headquartersEn: string;
    latitude: number;
    longitude: number;
    cache: {
      provider: string;
      temperatureC: number;
      feelsLikeC: number | null;
      humidity: number | null;
      windSpeedKmh: number | null;
      precipitationMm: number | null;
      weatherCode: number;
      conditionEn: string;
      conditionNe: string;
      isDay: boolean;
      fetchedAt: Date;
      expiresAt: Date;
    } | null;
  } | null = null;

  if (isDatabaseConfigured()) {
    try {
      dbDistrict = await prisma.weatherDistrict.findUnique({
        where: { code },
        include: { cache: true },
      });
    } catch {
      dbDistrict = null;
    }
  }

  const staticDistrict = NEPAL_77_DISTRICTS.find((d) => d.code === code);
  if (!dbDistrict && !staticDistrict) {
    throw new NotFoundError(`Unknown Nepal district: ${code}`);
  }

  const districtInfo = dbDistrict ?? staticDistrict!;

  // 1. Check DB cache if fresh
  if (!options.forceRefresh && dbDistrict?.cache && dbDistrict.cache.expiresAt > now) {
    const c = dbDistrict.cache;
    return {
      district: {
        code: districtInfo.code,
        nameEn: districtInfo.nameEn,
        nameNe: districtInfo.nameNe,
        provinceNumber: districtInfo.provinceNumber,
        provinceEn: districtInfo.provinceEn,
        provinceNe: districtInfo.provinceNe,
        headquartersEn: districtInfo.headquartersEn,
        latitude: districtInfo.latitude,
        longitude: districtInfo.longitude,
      },
      weather: {
        provider: c.provider,
        temperatureC: c.temperatureC,
        feelsLikeC: c.feelsLikeC,
        humidity: c.humidity,
        windSpeedKmh: c.windSpeedKmh,
        precipitationMm: c.precipitationMm,
        weatherCode: c.weatherCode,
        conditionEn: c.conditionEn,
        conditionNe: c.conditionNe,
        isDay: c.isDay,
        fetchedAt: c.fetchedAt.toISOString(),
        expiresAt: c.expiresAt.toISOString(),
        stale: false,
      },
      available: true,
      source: "db_cache",
    };
  }

  // 2. Check in-memory cache if fresh (used when DB is not connected or between DB writes)
  const mem = memoryCache.get(code);
  if (!options.forceRefresh && mem && mem.expiresAt > now) {
    return {
      district: {
        code: districtInfo.code,
        nameEn: districtInfo.nameEn,
        nameNe: districtInfo.nameNe,
        provinceNumber: districtInfo.provinceNumber,
        provinceEn: districtInfo.provinceEn,
        provinceNe: districtInfo.provinceNe,
        headquartersEn: districtInfo.headquartersEn,
        latitude: districtInfo.latitude,
        longitude: districtInfo.longitude,
      },
      weather: {
        ...mem.reading,
        fetchedAt: mem.fetchedAt.toISOString(),
        expiresAt: mem.expiresAt.toISOString(),
        stale: false,
      },
      available: true,
      source: "memory_cache",
    };
  }

  // 3. Fetch live from configured provider (deduplicated per district)
  try {
    const reading = await fetchWithDeduplication(
      code,
      districtInfo.latitude,
      districtInfo.longitude,
      provider
    );
    const fetchedAt = new Date();
    const expiresAt = new Date(fetchedAt.getTime() + ttlMinutes * 60 * 1000);

    memoryCache.set(code, { reading, fetchedAt, expiresAt });

    if (dbDistrict && isDatabaseConfigured()) {
      await prisma.weatherCache
        .upsert({
          where: { districtId: dbDistrict.id },
          update: {
            provider: reading.provider,
            temperatureC: reading.temperatureC,
            feelsLikeC: reading.feelsLikeC,
            humidity: reading.humidity,
            windSpeedKmh: reading.windSpeedKmh,
            precipitationMm: reading.precipitationMm,
            weatherCode: reading.weatherCode,
            conditionEn: reading.conditionEn,
            conditionNe: reading.conditionNe,
            isDay: reading.isDay,
            rawPayload: (reading.rawPayload ?? {}) as Prisma.InputJsonValue,
            fetchedAt,
            expiresAt,
          },
          create: {
            districtId: dbDistrict.id,
            provider: reading.provider,
            temperatureC: reading.temperatureC,
            feelsLikeC: reading.feelsLikeC,
            humidity: reading.humidity,
            windSpeedKmh: reading.windSpeedKmh,
            precipitationMm: reading.precipitationMm,
            weatherCode: reading.weatherCode,
            conditionEn: reading.conditionEn,
            conditionNe: reading.conditionNe,
            isDay: reading.isDay,
            rawPayload: (reading.rawPayload ?? {}) as Prisma.InputJsonValue,
            fetchedAt,
            expiresAt,
          },
        })
        .catch(() => {});
    }

    return {
      district: {
        code: districtInfo.code,
        nameEn: districtInfo.nameEn,
        nameNe: districtInfo.nameNe,
        provinceNumber: districtInfo.provinceNumber,
        provinceEn: districtInfo.provinceEn,
        provinceNe: districtInfo.provinceNe,
        headquartersEn: districtInfo.headquartersEn,
        latitude: districtInfo.latitude,
        longitude: districtInfo.longitude,
      },
      weather: {
        provider: reading.provider,
        temperatureC: reading.temperatureC,
        feelsLikeC: reading.feelsLikeC,
        humidity: reading.humidity,
        windSpeedKmh: reading.windSpeedKmh,
        precipitationMm: reading.precipitationMm,
        weatherCode: reading.weatherCode,
        conditionEn: reading.conditionEn,
        conditionNe: reading.conditionNe,
        isDay: reading.isDay,
        fetchedAt: fetchedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        stale: false,
      },
      available: true,
      source: "live",
    };
  } catch (err) {
    logger.warn("weather_provider_fetch_failed", {
      district: code,
      error: err instanceof Error ? err.message : String(err),
    });

    // Stale fallback from DB or memory if available
    const staleSource = dbDistrict?.cache ?? (mem ? { ...mem.reading, fetchedAt: mem.fetchedAt, expiresAt: mem.expiresAt } : null);
    if (staleSource) {
      return {
        district: {
          code: districtInfo.code,
          nameEn: districtInfo.nameEn,
          nameNe: districtInfo.nameNe,
          provinceNumber: districtInfo.provinceNumber,
          provinceEn: districtInfo.provinceEn,
          provinceNe: districtInfo.provinceNe,
          headquartersEn: districtInfo.headquartersEn,
          latitude: districtInfo.latitude,
          longitude: districtInfo.longitude,
        },
        weather: {
          provider: staleSource.provider,
          temperatureC: staleSource.temperatureC,
          feelsLikeC: staleSource.feelsLikeC,
          humidity: staleSource.humidity,
          windSpeedKmh: staleSource.windSpeedKmh,
          precipitationMm: staleSource.precipitationMm,
          weatherCode: staleSource.weatherCode,
          conditionEn: staleSource.conditionEn,
          conditionNe: staleSource.conditionNe,
          isDay: staleSource.isDay,
          fetchedAt: staleSource.fetchedAt.toISOString(),
          expiresAt: staleSource.expiresAt.toISOString(),
          stale: true,
        },
        available: true,
        source: "stale_fallback",
      };
    }

    // Honest unavailable state — never fabricated real-time readings
    return {
      district: {
        code: districtInfo.code,
        nameEn: districtInfo.nameEn,
        nameNe: districtInfo.nameNe,
        provinceNumber: districtInfo.provinceNumber,
        provinceEn: districtInfo.provinceEn,
        provinceNe: districtInfo.provinceNe,
        headquartersEn: districtInfo.headquartersEn,
        latitude: districtInfo.latitude,
        longitude: districtInfo.longitude,
      },
      weather: null,
      available: false,
      source: "unavailable",
    };
  }
}
