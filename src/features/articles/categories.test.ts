import { describe, expect, it } from "vitest";
import { categoryLabel } from "./categories";

describe("categoryLabel", () => {
  it("labels known categories and ignores anything else", () => {
    expect(categoryLabel("FENOMENO_NINO")).toBe("Fenómeno El Niño");
    expect(categoryLabel("OTRA")).toBeNull();
    expect(categoryLabel("__proto__")).toBeNull();
    expect(categoryLabel("toString")).toBeNull();
  });
});
