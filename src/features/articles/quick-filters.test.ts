import { describe, expect, it } from "vitest";
import { parseFilters } from "./filters";
import { buildQuickFilters } from "./quick-filters";

const TODAY = "2026-11-28";
const byLabel = (filters = parseFilters({})) =>
  Object.fromEntries(buildQuickFilters(filters, TODAY).map((f) => [f.label, f]));

describe("buildQuickFilters", () => {
  it("offers region, three zones and today in order, reusing the existing filter params", () => {
    expect(buildQuickFilters(parseFilters({}), TODAY).map((f) => f.label)).toEqual([
      "Toda la región",
      "Piura",
      "Sullana",
      "Catacaos",
      "Hoy",
    ]);
    const quick = byLabel();
    expect(quick["Toda la región"].href).toBe("/");
    expect(quick["Piura"].href).toBe("/?zona=2001");
    expect(quick["Sullana"].href).toBe("/?zona=2006");
    expect(quick["Catacaos"].href).toBe("/?zona=200105");
    expect(quick["Hoy"].href).toBe(`/?desde=${TODAY}&hasta=${TODAY}`);
  });

  it("marks the region as active when no zone is selected", () => {
    expect(byLabel()["Toda la región"].active).toBe(true);
    expect(byLabel(parseFilters({ zona: "2006" }))["Toda la región"].active).toBe(false);
  });

  it("marks the selected zone and keeps the other filters", () => {
    const quick = byLabel(parseFilters({ q: "lluvias", zona: "2006", pagina: "3" }));
    expect(quick["Sullana"].active).toBe(true);
    expect(quick["Catacaos"].active).toBe(false);
    // Changing the zone keeps the search text and resets the page.
    expect(quick["Catacaos"].href).toBe("/?q=lluvias&zona=200105");
  });

  it("toggles today on and off", () => {
    const off = byLabel(parseFilters({ q: "huaico" }))["Hoy"];
    expect(off.active).toBe(false);
    expect(off.href).toBe(`/?q=huaico&desde=${TODAY}&hasta=${TODAY}`);

    const on = byLabel(parseFilters({ q: "huaico", desde: TODAY, hasta: TODAY }))["Hoy"];
    expect(on.active).toBe(true);
    expect(on.href).toBe("/?q=huaico");
  });

  it("clears the zone with the region link but keeps the rest", () => {
    const quick = byLabel(parseFilters({ q: "lluvias", zona: "2006" }));
    expect(quick["Toda la región"].href).toBe("/?q=lluvias");
  });
});
