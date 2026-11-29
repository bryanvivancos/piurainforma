import { revalidateTag } from "next/cache";
import { ARTICLES_CACHE_TAG } from "@/features/articles/cache";
import { processBatch } from "@/features/ingestion/batch";
import { isAuthorized, readBodyWithLimit } from "@/features/ingestion/http";
import { createAdminClient } from "@/lib/supabase/clients";

const MAX_BODY_BYTES = 1_000_000;

const error = (status: number, code: string) => Response.json({ error: code }, { status });

export async function POST(request: Request) {
  if (!isAuthorized(request.headers.get("authorization"), process.env.INGESTION_API_TOKEN)) {
    return error(401, "unauthorized");
  }

  const body = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (!body.ok) return error(413, "payload_too_large");

  let json: unknown;
  try {
    json = JSON.parse(body.text);
  } catch {
    return error(400, "invalid_json");
  }

  const supabase = createAdminClient();
  const { data: sources, error: sourcesError } = await supabase
    .from("sources")
    .select("id, domain")
    .eq("is_active", true);
  if (sourcesError) {
    console.error("ingestion: failed to load sources", sourcesError.message);
    return error(500, "ingestion_failed");
  }

  const batch = processBatch(json, sources);
  if (!batch.ok) return error(400, batch.error);

  const { data, error: rpcError } = await supabase.rpc("ingest_articles", {
    p_articles: batch.rows,
    p_received: batch.received,
    p_rejected: batch.rejected.length,
  });
  if (rpcError) {
    console.error("ingestion: rpc failed", rpcError.message);
    return error(500, "ingestion_failed");
  }

  revalidateTag(ARTICLES_CACHE_TAG, "max");

  const counters = data as { inserted: number; updated: number };
  return Response.json({
    received: batch.received,
    inserted: counters.inserted,
    updated: counters.updated,
    rejected: batch.rejected,
  });
}
