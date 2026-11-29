import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const options = { auth: { persistSession: false, autoRefreshToken: false } } as const;

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Read-only client (publishable key). Subject to RLS: public reads only. */
export function createReadClient() {
  return createClient<Database>(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    options,
  );
}

/** Privileged client (secret key). Only for the ingestion endpoint. */
export function createAdminClient() {
  return createClient<Database>(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("SUPABASE_SECRET_KEY"),
    options,
  );
}
