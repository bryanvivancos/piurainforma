import { describe, expect, it } from "vitest";
import { resolveUbigeos } from "./ubigeo";

describe("resolveUbigeos", () => {
  it("assigns a district and its province", () => {
    expect(resolveUbigeos(["Castilla"])).toEqual(["2001", "200104"]);
  });

  it("matches synonyms and accents", () => {
    expect(resolveUbigeos(["tambo grande"])).toEqual(["2001", "200114"]);
    expect(resolveUbigeos(["Tambogrande"])).toEqual(["2001", "200114"]);
    expect(resolveUbigeos(["26 de octubre"])).toEqual(["2001", "200115"]);
    expect(resolveUbigeos(["veintiseis de octubre"])).toEqual(["2001", "200115"]);
    expect(resolveUbigeos(["Máncora"])).toEqual(["2007", "200706"]);
    expect(resolveUbigeos(["Pariñas"])).toEqual(["2007", "200701"]);
  });

  it("assigns only the province when the name matches a province", () => {
    expect(resolveUbigeos(["sullana"])).toEqual(["2006"]);
    expect(resolveUbigeos(["Morropón"])).toEqual(["2004"]);
    expect(resolveUbigeos(["talara"])).toEqual(["2007"]);
  });

  it("never assigns ambiguous names or common words", () => {
    const excluded = [
      "piura", "salitral", "bellavista", "el bosque",
      "lagunas", "suyo", "frias", "vice", "el alto", "progreso",
      "buenos aires", "arenal", "montero", "bernal",
    ];
    expect(resolveUbigeos(excluded)).toEqual([]);
  });

  it("ignores unknown places and returns sorted unique codes", () => {
    expect(resolveUbigeos(["castilla", "Castilla", "catacaos", "el chilcal", "alto piura"])).toEqual([
      "2001",
      "200104",
      "200105",
    ]);
  });
});
