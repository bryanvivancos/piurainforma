import { describe, expect, it } from "vitest";
import { isAuthorized, readBodyWithLimit } from "./http";

const TOKEN = "a".repeat(64);

describe("isAuthorized", () => {
  it("accepts the exact bearer token", () => {
    expect(isAuthorized(`Bearer ${TOKEN}`, TOKEN)).toBe(true);
  });

  it("rejects missing, malformed or wrong tokens", () => {
    expect(isAuthorized(null, TOKEN)).toBe(false);
    expect(isAuthorized(TOKEN, TOKEN)).toBe(false);
    expect(isAuthorized(`Bearer ${TOKEN}x`, TOKEN)).toBe(false);
    expect(isAuthorized("Bearer ", TOKEN)).toBe(false);
  });

  it("rejects everything when the server token is missing or too short", () => {
    expect(isAuthorized("Bearer ", "")).toBe(false);
    expect(isAuthorized(`Bearer short`, "short")).toBe(false);
    expect(isAuthorized(`Bearer ${TOKEN}`, undefined)).toBe(false);
  });
});

describe("readBodyWithLimit", () => {
  const req = (body: string, headers: Record<string, string> = {}) =>
    new Request("https://x.test", { method: "POST", body, headers });

  it("returns the body under the limit", async () => {
    expect(await readBodyWithLimit(req("hola"), 10)).toEqual({ ok: true, text: "hola" });
  });

  it("fails fast on a declared content-length over the limit", async () => {
    expect(await readBodyWithLimit(req("x", { "content-length": "11" }), 10)).toEqual({ ok: false });
  });

  it("fails when the streamed body exceeds the limit", async () => {
    expect(await readBodyWithLimit(req("x".repeat(11)), 10)).toEqual({ ok: false });
  });
});
