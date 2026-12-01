import { describe, expect, it } from "vitest";
import { ASSIGNABLE_DISTRICTS, PROVINCES } from "@/features/ingestion/ubigeo";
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

  it("pressing the active zone clears it and keeps the other filters, resetting the page", () => {
    const quick = byLabel(parseFilters({ q: "lluvias", zona: "2006", desde: TODAY, hasta: TODAY, pagina: "4" }));
    expect(quick["Sullana"].active).toBe(true);
    expect(quick["Sullana"].href).toBe(`/?q=lluvias&desde=${TODAY}&hasta=${TODAY}`);
    // Inactive zones still switch to themselves.
    expect(quick["Piura"].href).toBe(`/?q=lluvias&zona=2001&desde=${TODAY}&hasta=${TODAY}`);
  });

  it("toggles today independently of the zone and resets the page", () => {
    const on = byLabel(parseFilters({ zona: "200105", pagina: "2" }))["Hoy"];
    expect(on.href).toBe(`/?zona=200105&desde=${TODAY}&hasta=${TODAY}`);
    const off = byLabel(parseFilters({ zona: "200105", desde: TODAY, hasta: TODAY, pagina: "2" }))["Hoy"];
    expect(off.href).toBe("/?zona=200105");
  });

  it("maps each quick zone to its official UBIGEO name", () => {
    const names = Object.fromEntries([...PROVINCES, ...ASSIGNABLE_DISTRICTS].map((z) => [z.code, z.name]));
    const href = (label: string) => new URL(byLabel()[label].href, "http://x").searchParams.get("zona")!;
    expect(names[href("Piura")]).toBe("Piura");
    expect(names[href("Sullana")]).toBe("Sullana");
    expect(names[href("Catacaos")]).toBe("Catacaos");
  });

  it("clears the zone with the region link but keeps the rest", () => {
    const quick = byLabel(parseFilters({ q: "lluvias", zona: "2006" }));
    expect(quick["Toda la región"].href).toBe("/?q=lluvias");
  });
});
