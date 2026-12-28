export interface WeatherReading {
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
  rawPayload?: Record<string, unknown>;
}

export interface WeatherProvider {
  readonly name: string;
  fetchCurrent(latitude: number, longitude: number): Promise<WeatherReading>;
}

const WMO_CONDITIONS: Record<number, { en: string; ne: string }> = {
  0: { en: "Clear sky", ne: "सफा आकाश" },
  1: { en: "Mainly clear", ne: "प्रायः सफा" },
  2: { en: "Partly cloudy", ne: "आंशिक बदली" },
  3: { en: "Overcast", ne: "पूर्ण बदली" },
  45: { en: "Fog", ne: "कुहिरो" },
  48: { en: "Rime fog", ne: "बाक्लो कुहिरो" },
  51: { en: "Light drizzle", ne: "हल्का सिमसिमे वर्षा" },
  53: { en: "Moderate drizzle", ne: "मध्यम सिमसिमे वर्षा" },
  55: { en: "Dense drizzle", ne: "बाक्लो सिमसिमे वर्षा" },
  61: { en: "Light rain", ne: "हल्का वर्षा" },
  63: { en: "Moderate rain", ne: "मध्यम वर्षा" },
  65: { en: "Heavy rain", ne: "भारी वर्षा" },
  71: { en: "Light snow", ne: "हल्का हिमपात" },
  73: { en: "Moderate snow", ne: "मध्यम हिमपात" },
  75: { en: "Heavy snow", ne: "भारी हिमपात" },
  80: { en: "Light rain showers", ne: "हल्का झरी" },
  81: { en: "Moderate rain showers", ne: "मध्यम झरी" },
  82: { en: "Violent rain showers", ne: "तीव्र झरी" },
  95: { en: "Thunderstorm", ne: "मेघगर्जन सहित वर्षा" },
  96: { en: "Thunderstorm with hail", ne: "असिना सहित मेघगर्जन" },
  99: { en: "Heavy thunderstorm with hail", ne: "भारी असिना सहित मेघगर्जन" },
};

export function describeWmoCode(code: number): { en: string; ne: string } {
  return WMO_CONDITIONS[code] ?? { en: "Variable weather", ne: "परिवर्तनशील मौसम" };
}

export class OpenMeteoProvider implements WeatherProvider {
  readonly name = "open-meteo";

  async fetchCurrent(latitude: number, longitude: number): Promise<WeatherReading> {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      timezone: "Asia/Kathmandu",
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
        signal: controller.signal,
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Open-Meteo HTTP ${res.status}`);
      }

      const json = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          apparent_temperature?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          precipitation?: number;
          weather_code?: number;
          is_day?: number;
        };
      };

      const c = json.current;
      if (!c || typeof c.temperature_2m !== "number") {
        throw new Error("Open-Meteo returned incomplete current weather payload");
      }

      const code = typeof c.weather_code === "number" ? c.weather_code : 0;
      const desc = describeWmoCode(code);

      return {
        provider: this.name,
        temperatureC: Number(c.temperature_2m.toFixed(1)),
        feelsLikeC:
          typeof c.apparent_temperature === "number"
            ? Number(c.apparent_temperature.toFixed(1))
            : null,
        humidity: typeof c.relative_humidity_2m === "number" ? Math.round(c.relative_humidity_2m) : null,
        windSpeedKmh:
          typeof c.wind_speed_10m === "number" ? Number(c.wind_speed_10m.toFixed(1)) : null,
        precipitationMm:
          typeof c.precipitation === "number" ? Number(c.precipitation.toFixed(1)) : null,
        weatherCode: code,
        conditionEn: desc.en,
        conditionNe: desc.ne,
        isDay: c.is_day !== 0,
        rawPayload: c as Record<string, unknown>,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

export function getWeatherProvider(): WeatherProvider {
  return new OpenMeteoProvider();
}
