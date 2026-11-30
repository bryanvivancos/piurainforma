"use client";

import { Analytics } from "@vercel/analytics/next";
import { stripUrlDetails } from "@/lib/analytics";

// Client wrapper: `beforeSend` is a function and cannot be passed from a Server Component.
export function WebAnalytics() {
  return <Analytics beforeSend={stripUrlDetails} />;
}
