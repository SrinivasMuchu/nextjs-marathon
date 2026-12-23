import { BASE_URL } from "@/config";

const FEEDBACK_API_BASE = "/v1/cad/feedback";

/** Flow 8: published quotes and the honest average for a converter page (server or client). */
export async function getPublicQuotes({ route, family } = {}) {
  const params = new URLSearchParams();
  if (route) params.set("route", route);
  if (family) params.set("family", family);
  const res = await fetch(`${BASE_URL}${FEEDBACK_API_BASE}/quotes?${params.toString()}`, {
    next: { revalidate: 3600 }, // a withdrawn quote leaves the page within the hour (promise: 24 h)
    signal: AbortSignal.timeout(5000), // never hold up a page render or a build on the API
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json?.meta?.success ? json.data : null;
}

/**
 * Honest feedback average (lows included).
 * - no args → site-wide (homepage)
 * - { route: 'stl-to-step' } → that route's family (e.g. mesh_to_solid) for converter JSON-LD
 * - { family: 'drawing' } → 3D→2D / techdraw JSON-LD
 */
export async function getPublicRatingSummary({ route, family } = {}) {
  try {
    const params = new URLSearchParams();
    if (route) params.set("route", route);
    if (family) params.set("family", family);
    const qs = params.toString();
    const res = await fetch(
      `${BASE_URL}${FEEDBACK_API_BASE}/rating-summary${qs ? `?${qs}` : ""}`,
      {
        // Re-read every 10 min: short enough that an empty build-time result is
        // replaced quickly, without forcing the page to render on every request.
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.meta?.success ? json.data : null;
  } catch {
    return null;
  }
}

/** Build AggregateRating for SoftwareApplication / WebApplication JSON-LD. */
export function buildAggregateRatingSchema(ratingSummary) {
  const ratingValue = Number(ratingSummary?.average);
  const ratingCount = Number(ratingSummary?.rating_count);
  if (
    !Number.isFinite(ratingValue) ||
    ratingValue <= 0 ||
    !Number.isFinite(ratingCount) ||
    ratingCount <= 0
  ) {
    return null;
  }
  return {
    "@type": "AggregateRating",
    ratingValue: String(ratingValue),
    ratingCount: String(ratingCount),
    bestRating: String(ratingSummary?.best_rating ?? 5),
    worstRating: String(ratingSummary?.worst_rating ?? 1),
  };
}
