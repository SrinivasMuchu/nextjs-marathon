import { BASE_URL } from '@/config';

/**
 * Server-side fetches for library pages.
 *
 * Only a real "not found" from the backend becomes `null` (the page then calls
 * notFound()). Any other failure (timeout, 5xx, `success:false`) throws, so Next
 * keeps serving the last good cached page, or answers 5xx and Google retries
 * later. Before this, every hiccup returned 404 and Google dropped the page.
 */

const DESIGN_REVALIDATE_SECONDS = 300;
const CATEGORIES_REVALIDATE_SECONDS = 600;
const TIMEOUT_MS = 8000;

/** One library design by route, or `null` when the backend says it does not exist. */
export async function fetchLibraryDesign(route) {
  const res = await fetch(
    `${BASE_URL}/v1/cad/get-industry-part-design?industry_design_route=${encodeURIComponent(route)}`,
    {
      next: { revalidate: DESIGN_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    },
  );
  // The backend answers HTTP 404 only for "Design not found"; other errors are 200 + success:false.
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`get-industry-part-design HTTP ${res.status} for ${route}`);
  const json = await res.json();
  if (json?.meta?.success === false) {
    if (/not found/i.test(json?.meta?.message || '')) return null;
    throw new Error(json?.meta?.message || `get-industry-part-design failed for ${route}`);
  }
  return json?.data?.response ? json.data : null;
}

/** All library categories. Throws if they cannot be loaded (never an empty list on error). */
export async function fetchLibraryCategories() {
  const res = await fetch(`${BASE_URL}/v1/cad/get-categories`, {
    next: { revalidate: CATEGORIES_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`get-categories HTTP ${res.status}`);
  const json = await res.json();
  if (!json?.meta?.success || !Array.isArray(json?.data)) {
    throw new Error(json?.meta?.message || 'get-categories failed');
  }
  return json.data;
}
