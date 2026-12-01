import { describe, expect, it } from "vitest";
import sample from "./__fixtures__/scraper-sample.json";
import { processBatch, type ActiveSource } from "./batch";

const sources: ActiveSource[] = [
  { id: 1, domain: "eltiempo.pe" },
  { id: 2, domain: "elregionalpiura.com.pe" },
  { id: 3, domain: "lahora.pe" },
];

function article(overrides: { data?: Record<string, unknown>; [key: string]: unknown } = {}) {
  const { data, ...rest } = overrides;
  return {
    id: "post-1",
    data: {
      image: "",
      title: "Lluvias en Piura",
      published: "2026-11-28T00:00:00.000Z",
      author: "",
      leader: "Resumen",
      postUrl: "https://eltiempo.pe/local/lluvias-en-piura/",
      ...data,
    },
    relevanceScore: 5,
    matchedCategories: ["CLIMA_LLUVIAS"],
    matchedKeywords: ["lluvias"],
    locations: ["castilla"],
    ...rest,
  };
}

function ok(body: unknown) {
  const result = processBatch(body, sources);
  if (!result.ok) throw new Error(`unexpected envelope error: ${result.error}`);
  return result;
}

describe("processBatch envelope", () => {
  it("accepts { articles: [...] } and a bare array", () => {
    expect(ok({ articles: [article()] }).rows).toHaveLength(1);
    expect(ok([article()]).rows).toHaveLength(1);
  });

  it("rejects invalid envelopes", () => {
    expect(processBatch({ items: [] }, sources)).toEqual({ ok: false, error: "invalid_envelope" });
    expect(processBatch("nope", sources)).toEqual({ ok: false, error: "invalid_envelope" });
  });

  it("rejects more than 200 articles", () => {
    const body = { articles: Array.from({ length: 201 }, () => article()) };
    expect(processBatch(body, sources)).toEqual({ ok: false, error: "too_many_articles" });
  });

  it("accepts an empty batch", () => {
    expect(ok({ articles: [] })).toEqual({ ok: true, received: 0, rows: [], rejected: [] });
  });
});

describe("processBatch with the synthetic scraper sample", () => {
  it("accepts every article and normalizes it", () => {
    const result = ok({ articles: sample });
    expect(result.received).toBe(5);
    expect(result.rejected).toEqual([]);
    expect(result.rows).toHaveLength(5);

    const first = result.rows[0];
    expect(first).toMatchObject({
      source_id: 1,
      external_id: "synthetic-1",
      title: "Ejemplo: lluvias intensas acumulan agua en zonas bajas",
      original_url: "https://eltiempo.pe/local/ejemplo-sintetico-lluvias-intensas",
      image_url: "https://media.eltiempo.pe/ejemplo/lluvia-1.webp",
      published_on: "2026-11-28",
      relevance_score: 7,
      categories: ["CLIMA_LLUVIAS", "INUNDACIONES_HIDROLOGIA"],
      ubigeos: ["2001", "200104", "200115"],
    });
    expect(first.description!.length).toBeLessThanOrEqual(300);
    expect(first.locations).toContain("lagunas");
    expect(result.rows[3].source_id).toBe(2);
  });
});

describe("processBatch per-article validation", () => {
  it("rejects invalid articles one by one without aborting the batch", () => {
    const result = ok({
      articles: [
        article({ data: { title: "   " } }),
        article({ data: { postUrl: "http://eltiempo.pe/x" } }),
        article({ data: { postUrl: "https://unknown.pe/x" } }),
        article({ data: { published: "ayer" } }),
        "garbage",
        article({ data: { postUrl: "https://eltiempo.pe/ok" } }),
      ],
    });
    expect(result.received).toBe(6);
    expect(result.rows).toHaveLength(1);
    expect(result.rejected.map((r) => r.index)).toEqual([0, 1, 2, 3, 4]);
    expect(result.rejected[2].reason).toBe("unknown_source");
    for (const r of result.rejected) expect(r.reason).toBeTruthy();
  });

  it("rejects values the database would refuse instead of failing the batch", () => {
    const result = ok([
      article({ relevanceScore: 9_999_999_999 }),
      article({ data: { published: "0000-01-01" } }),
      article({ data: { published: "0000-01-01T05:00:00.000Z" } }),
      article({ data: { postUrl: `https://eltiempo.pe/${"a".repeat(2100)}` } }),
      article({ data: { postUrl: "https://eltiempo.pe/ok" } }),
    ]);
    expect(result.rejected.map((r) => r.index)).toEqual([0, 1, 2, 3]);
    expect(result.rows).toHaveLength(1);
  });

  it("caps categories at 20 items", () => {
    const many = Array.from({ length: 30 }, (_, i) => `CAT_${i}`);
    expect(ok([article({ matchedCategories: many })]).rows[0].categories).toHaveLength(20);
  });

  it("matches sources by subdomain and ignores unknown fields", () => {
    const result = ok([article({ data: { postUrl: "https://www.ElTiempo.pe/a" }, extra: 1 })]);
    expect(result.rows[0]).toMatchObject({ source_id: 1, original_url: "https://www.eltiempo.pe/a" });
    expect(result.rows[0]).not.toHaveProperty("extra");
  });

  it("defaults missing arrays and score", () => {
    const result = ok([
      {
        data: { title: "Sin extras", postUrl: "https://eltiempo.pe/sin-extras" },
      },
    ]);
    expect(result.rows[0]).toMatchObject({
      external_id: null,
      categories: [],
      keywords: [],
      locations: [],
      ubigeos: [],
      relevance_score: 0,
      published_on: null,
      image_url: null,
      author: null,
      description: null,
    });
  });
});

describe("canonical URL", () => {
  it("removes tracking params, fragment and trailing slash; lowercases host", () => {
    const url =
      "https://ElTiempo.pe/local/nota/?utm_source=fb&id=3&fbclid=x&gclid=y&utm_campaign=z#comentarios";
    expect(ok([article({ data: { postUrl: url } })]).rows[0].original_url).toBe(
      "https://eltiempo.pe/local/nota?id=3",
    );
  });
});

describe("dates", () => {
  const publishedOn = (published: unknown) =>
    ok([article({ data: { published } })]).rows[0].published_on;

  it("treats UTC midnight as a date without time", () => {
    expect(publishedOn("2026-11-28T00:00:00.000Z")).toBe("2026-11-28");
  });

  it("treats +00:00 midnight like Z", () => {
    expect(publishedOn("2026-11-28T00:00:00+00:00")).toBe("2026-11-28");
  });

  it("accepts YYYY-MM-DD, empty and null", () => {
    expect(publishedOn("2026-11-27")).toBe("2026-11-27");
    expect(publishedOn("")).toBeNull();
    expect(publishedOn(null)).toBeNull();
  });

  it("converts timestamps with time to the Lima date", () => {
    expect(publishedOn("2026-11-28T03:30:00.000Z")).toBe("2026-11-27");
    expect(publishedOn("2026-11-28T15:00:00-05:00")).toBe("2026-11-28");
  });
});

describe("texts and images", () => {
  it("collapses whitespace and truncates the leader to 300 characters", () => {
    const row = ok([
      article({ data: { title: "  Lluvias \n en   Piura ", leader: "a ".repeat(400), author: "  " } }),
    ]).rows[0];
    expect(row.title).toBe("Lluvias en Piura");
    expect(row.description!.length).toBeLessThanOrEqual(300);
    expect(row.description!.endsWith("…")).toBe(true);
    expect(row.author).toBeNull();
  });

  it("keeps images only when https and on the source domain", () => {
    const image = (img: string) => ok([article({ data: { image: img } })]).rows[0].image_url;
    expect(image("https://media.eltiempo.pe/a.webp")).toBe("https://media.eltiempo.pe/a.webp");
    expect(image("http://media.eltiempo.pe/a.webp")).toBeNull();
    expect(image("https://evil.example/a.webp")).toBeNull();
    expect(image("https://noteltiempo.pe/a.webp")).toBeNull();
    expect(image("not a url")).toBeNull();
  });
});

describe("in-batch deduplication", () => {
  it("keeps one row per canonical URL, preferring the most complete version", () => {
    const result = ok([
      article({ data: { postUrl: "https://eltiempo.pe/dup/", leader: "" }, locations: [] }),
      article({ data: { postUrl: "https://eltiempo.pe/dup?utm_source=x", leader: "Completo" } }),
      article({ data: { postUrl: "https://eltiempo.pe/other" } }),
    ]);
    expect(result.received).toBe(3);
    expect(result.rejected).toEqual([]);
    expect(result.rows).toHaveLength(2);
    expect(result.rows.find((r) => r.original_url === "https://eltiempo.pe/dup")!.description).toBe(
      "Completo",
    );
  });
});

describe("multiple sources", () => {
  it("resolves each article to its source by domain, whatever the external id prefix", () => {
    const result = ok({
      articles: [
        article({ id: "elTiempo:10", data: { postUrl: "https://eltiempo.pe/local/a" } }),
        article({ id: "elRegional:11", data: { postUrl: "https://elregionalpiura.com.pe/index.php/b" } }),
        article({ id: "laHora:12", data: { postUrl: "https://lahora.pe/piura/c/?utm_source=fb" } }),
        article({ id: "laHora:13", data: { postUrl: "https://www.lahora.pe/piura/d" } }),
      ],
    });
    expect(result.rejected).toEqual([]);
    expect(result.rows.map((r) => [r.source_id, r.external_id, r.original_url])).toEqual([
      [1, "elTiempo:10", "https://eltiempo.pe/local/a"],
      [2, "elRegional:11", "https://elregionalpiura.com.pe/index.php/b"],
      [3, "laHora:12", "https://lahora.pe/piura/c"],
      [3, "laHora:13", "https://www.lahora.pe/piura/d"],
    ]);
  });

  it("keeps the image URL of the new source (display is gated later by allow_images)", () => {
    const result = ok([article({ data: { postUrl: "https://lahora.pe/x", image: "https://lahora.pe/a.jpg" } })]);
    expect(result.rows[0].image_url).toBe("https://lahora.pe/a.jpg");
  });

  it("rejects look-alike domains of the new source", () => {
    const result = ok([article({ data: { postUrl: "https://notlahora.pe/x" } })]);
    expect(result.rows).toEqual([]);
    expect(result.rejected).toEqual([{ index: 0, reason: "unknown_source" }]);
  });

  it("keeps empty batches valid with three sources", () => {
    expect(ok([])).toEqual({ ok: true, received: 0, rows: [], rejected: [] });
  });
});
