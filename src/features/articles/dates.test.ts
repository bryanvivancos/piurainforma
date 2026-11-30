import { describe, expect, it } from "vitest";
import { ageLabel, formatDate, formatDateTime, formatLongDateLima, isCollectionDelayed, limaToday, timeAgo } from "./dates";

// 2026-11-29T02:00Z is still Nov 28 in Lima (UTC-5).
const NOW = new Date("2026-11-29T02:00:00Z");

describe("ageLabel (Lima calendar)", () => {
  it("labels today, yesterday and older dates", () => {
    expect(ageLabel("2026-11-28", NOW)).toBe("Hoy");
    expect(ageLabel("2026-11-27", NOW)).toBe("Ayer");
    expect(ageLabel("2026-11-20", NOW)).toBe("Hace 8 días");
  });

  it("returns null for future dates", () => {
    expect(ageLabel("2026-11-29", NOW)).toBeNull();
  });
});

describe("limaToday / formatLongDateLima", () => {
  it("uses the Lima calendar day, not UTC", () => {
    expect(limaToday(NOW)).toBe("2026-11-28");
    expect(formatLongDateLima(NOW)).toBe("sábado, 28 de noviembre de 2026");
  });
});

describe("formatDate", () => {
  it("formats a date-only value without shifting the day", () => {
    expect(formatDate("2026-11-28")).toBe("28 de noviembre de 2026");
  });
});

describe("formatDateTime", () => {
  it("formats a timestamp in Lima time", () => {
    expect(formatDateTime("2026-11-29T02:05:00Z")).toBe("28 de noviembre de 2026 a las 21:05");
  });
});

describe("timeAgo", () => {
  it("describes elapsed time", () => {
    expect(timeAgo("2026-11-29T01:59:40Z", NOW)).toBe("hace menos de 1 minuto");
    expect(timeAgo("2026-11-29T01:48:00Z", NOW)).toBe("hace 12 min");
    expect(timeAgo("2026-11-28T23:00:00Z", NOW)).toBe("hace 3 h");
    expect(timeAgo("2026-11-26T00:00:00Z", NOW)).toBe("hace 3 días");
  });
});

describe("isCollectionDelayed", () => {
  it("flags missing runs or runs older than one hour", () => {
    expect(isCollectionDelayed(null, NOW)).toBe(true);
    expect(isCollectionDelayed("2026-11-29T00:59:00Z", NOW)).toBe(true);
    expect(isCollectionDelayed("2026-11-29T01:30:00Z", NOW)).toBe(false);
  });
});
