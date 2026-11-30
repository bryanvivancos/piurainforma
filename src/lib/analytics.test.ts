import { describe, expect, it } from "vitest";
import { stripUrlDetails } from "./analytics";

describe("stripUrlDetails", () => {
  it("removes search terms and filters from the query string", () => {
    const result = stripUrlDetails({ type: "pageview", url: "https://piurainforma.pe/?q=lluvia&zona=2006&pagina=3" });
    expect(result).toEqual({ type: "pageview", url: "https://piurainforma.pe/" });
  });

  it("removes the fragment and keeps the path", () => {
    const result = stripUrlDetails({ type: "pageview", url: "https://piurainforma.pe/acerca?x=1#fuentes" });
    expect(result).toEqual({ type: "pageview", url: "https://piurainforma.pe/acerca" });
  });

  it("leaves a clean URL unchanged", () => {
    const result = stripUrlDetails({ type: "pageview", url: "https://piurainforma.pe/acerca" });
    expect(result).toEqual({ type: "pageview", url: "https://piurainforma.pe/acerca" });
  });

  it("drops events whose URL cannot be parsed", () => {
    expect(stripUrlDetails({ type: "pageview", url: "not a url" })).toBeNull();
  });
});
