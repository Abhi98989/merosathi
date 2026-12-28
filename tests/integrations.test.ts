import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getDistrictWeather,
  resetWeatherMemoryCache,
} from "@/modules/weather/service";
import type { WeatherProvider } from "@/modules/weather/provider";
import {
  convertAdToBs,
  convertBsToAd,
  getDaysInBsMonth,
} from "@/modules/nepali-calendar/service";
import { verifyImageMagicBytes } from "@/modules/media/service";
import {
  buildArticleJsonLd,
  buildLanguageAlternates,
} from "@/modules/seo/service";
import { NotFoundError } from "@/lib/errors";

describe("Phase 5 Integrations", () => {
  describe("77-District Weather Caching & Fallback", () => {
    beforeEach(() => {
      resetWeatherMemoryCache();
    });

    it("caches district weather responses and avoids duplicate provider calls", async () => {
      const fetchCurrent = vi.fn().mockResolvedValue({
        provider: "mock-provider",
        temperatureC: 21.5,
        feelsLikeC: 20.8,
        humidity: 62,
        windSpeedKmh: 8.4,
        precipitationMm: 0,
        weatherCode: 1,
        conditionEn: "Mainly clear",
        conditionNe: "प्रायः सफा",
        isDay: true,
      });

      const mockProvider: WeatherProvider = {
        name: "mock-provider",
        fetchCurrent,
      };

      const first = await getDistrictWeather("kathmandu", {
        provider: mockProvider,
        ttlMinutes: 30,
      });
      expect(first.available).toBe(true);
      expect(first.source).toBe("live");
      expect(first.weather?.temperatureC).toBe(21.5);
      expect(fetchCurrent).toHaveBeenCalledTimes(1);

      const second = await getDistrictWeather("kathmandu", {
        provider: mockProvider,
        ttlMinutes: 30,
      });
      expect(second.available).toBe(true);
      expect(second.source).toBe("memory_cache");
      expect(fetchCurrent).toHaveBeenCalledTimes(1);
    });

    it("returns an honest unavailable state when provider fails and no cache exists", async () => {
      const failingProvider: WeatherProvider = {
        name: "failing",
        fetchCurrent: vi.fn().mockRejectedValue(new Error("Upstream timeout")),
      };

      const res = await getDistrictWeather("kaski", { provider: failingProvider });
      expect(res.available).toBe(false);
      expect(res.weather).toBeNull();
      expect(res.source).toBe("unavailable");
    });

    it("rejects unknown district codes with NotFoundError", async () => {
      await expect(getDistrictWeather("not-a-district")).rejects.toThrow(NotFoundError);
    });
  });

  describe("Nepali Patro (Verified BS/AD Conversion)", () => {
    it("accurately converts known AD dates to BS and round-trips back", () => {
      // 2024-04-13 is Baisakh 1, 2081 BS (Nepali New Year 2081)
      const adNewYear2081 = new Date(Date.UTC(2024, 3, 13, 6, 0, 0));
      const bs = convertAdToBs(adNewYear2081);
      expect(bs.bsYear).toBe(2081);
      expect(bs.bsMonth).toBe(1);
      expect(bs.bsDay).toBe(1);
      expect(bs.bsMonthNameEn).toBe("Baisakh");
      expect(bs.bsMonthNameNe).toBe("वैशाख");

      const backToAd = convertBsToAd(2081, 1, 1);
      expect(backToAd.getFullYear()).toBe(2024);
      expect(backToAd.getMonth()).toBe(3);
      expect(backToAd.getDate()).toBe(13);
    });

    it("computes valid BS month lengths (29 to 32 days)", () => {
      for (let m = 1; m <= 12; m++) {
        const days = getDaysInBsMonth(2083, m);
        expect(days).toBeGreaterThanOrEqual(29);
        expect(days).toBeLessThanOrEqual(32);
      }
    });
  });

  describe("Media Upload Magic-Byte Validation", () => {
    it("accepts valid PNG/JPEG headers and rejects spoofed text files", () => {
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
      const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
      const fake = Buffer.from("<script>alert(1)</script>");

      expect(verifyImageMagicBytes(png, "image/png")).toBe(true);
      expect(verifyImageMagicBytes(jpg, "image/jpeg")).toBe(true);
      expect(verifyImageMagicBytes(fake, "image/png")).toBe(false);
    });
  });

  describe("SEO & JSON-LD Builders", () => {
    it("builds valid hreflang alternates and Article schema", () => {
      const alts = buildLanguageAlternates({
        ne: "/ne/articles/nepal-guide",
        en: "/en/articles/nepal-guide",
      });
      expect(alts["ne-NP"]).toContain("/ne/articles/nepal-guide");
      expect(alts["en-US"]).toContain("/en/articles/nepal-guide");
      expect(alts["x-default"]).toContain("/ne/articles/nepal-guide");

      const schema = buildArticleJsonLd({
        headline: "Nepal Guide",
        description: "Practical guide",
        pathname: "/en/articles/nepal-guide",
        locale: "en",
        authorName: "Editorial Desk",
        authorPathname: "/en/authors/desk",
        updatedAt: new Date("2026-12-28T00:00:00Z"),
      });
      expect(schema["@type"]).toBe("Article");
      expect(schema.inLanguage).toBe("en-US");
    });
  });
});
