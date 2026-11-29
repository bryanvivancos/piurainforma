import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS, filtersToSearch, parseFilters } from "./filters";

describe("parseFilters", () => {
  it("returns defaults for empty params", () => {
    expect(parseFilters({})).toEqual(DEFAULT_FILTERS);
  });

  it("parses valid params", () => {
    expect(
      parseFilters({
        q: "  huaico  ",
        categoria: "FENOMENO_NINO",
        zona: "200104",
        desde: "2026-11-01",
        hasta: "2026-11-28",
        pagina: "3",
      }),
    ).toEqual({
      q: "huaico",
      categoria: "FENOMENO_NINO",
      zona: "200104",
      desde: "2026-11-01",
      hasta: "2026-11-28",
      pagina: 3,
    });
  });

  it("replaces each invalid value with its default", () => {
    expect(
      parseFilters({
        q: "x".repeat(101),
        categoria: "OTRA",
        zona: "200204", // Lagunas: never assigned, so not offered
        desde: "2026-02-30",
        hasta: "ayer",
        pagina: "-2",
      }),
    ).toEqual(DEFAULT_FILTERS);
    expect(parseFilters({ pagina: "abc" }).pagina).toBe(1);
    expect(parseFilters({ desde: "0000-01-01", hasta: "9999-12-31" })).toEqual(DEFAULT_FILTERS);
    expect(parseFilters({ pagina: "1.5" }).pagina).toBe(1);
  });

  it("accepts province codes and takes the first value of repeated params", () => {
    expect(parseFilters({ zona: ["2006", "2001"] }).zona).toBe("2006");
  });

  it("swaps an inverted date range", () => {
    const f = parseFilters({ desde: "2026-11-28", hasta: "2026-11-01" });
    expect([f.desde, f.hasta]).toEqual(["2026-11-01", "2026-11-28"]);
  });
});

describe("filtersToSearch", () => {
  it("serializes only non-default values and overrides the page", () => {
    const filters = parseFilters({ q: "lluvia", zona: "2006", pagina: "2" });
    expect(filtersToSearch(filters, { pagina: 3 })).toBe("?q=lluvia&zona=2006&pagina=3");
    expect(filtersToSearch(filters, { pagina: 1 })).toBe("?q=lluvia&zona=2006");
    expect(filtersToSearch(DEFAULT_FILTERS)).toBe("");
  });
});
