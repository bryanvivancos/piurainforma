import type { BeforeSend } from "@vercel/analytics/next";

/**
 * Removes the query string and fragment from the URL reported to analytics.
 * Search terms (`q`) and filters live in the query string and must never leave the browser.
 */
export const stripUrlDetails: BeforeSend = (event) => {
  try {
    const url = new URL(event.url);
    url.search = "";
    url.hash = "";
    return { ...event, url: url.toString() };
  } catch {
    // A URL we cannot parse cannot be proven clean: drop the event.
    return null;
  }
};
