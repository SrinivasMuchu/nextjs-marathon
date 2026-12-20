import { notFound, permanentRedirect } from 'next/navigation';
import { BASE_URL } from '@/config';

/**
 * Server-side fetches for /industry pages.
 *
 * The backend answers 200 + `success:false` for both "not found" and real errors,
 * and tells them apart only by message. A real "not found" becomes `null` (the page
 * then 404s). Every other failure throws, so Next serves the last good cached page
 * or a 5xx that Google retries, instead of a 404 that drops the page from the index.
 */

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;

async function getIndustryApi(path, notFoundMessage) {
  const res = await fetch(`${BASE_URL}/v1/cad/${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${path} HTTP ${res.status}`);
  const json = await res.json();
  if (json?.meta?.success === false) {
    if (notFoundMessage && notFoundMessage.test(json?.meta?.message || '')) return null;
    throw new Error(json?.meta?.message || `${path} failed`);
  }
  return json?.data ?? null;
}

const q = (value) => encodeURIComponent(String(value ?? ''));

/** One industry by route, or `null` if it does not exist / is hidden. */
export function fetchIndustry(route) {
  return getIndustryApi(`get-industry-data?route=${q(route)}`, /no industrial data found/i);
}

/** Industry meta fields (title/description) by route, or `null`. */
export function fetchIndustryMeta(route) {
  return getIndustryApi(`get-industry-data?meta_route=${q(route)}`, /no industrial data found/i);
}

/** All visible industries ({ _id, industry, route, ... }). */
export async function fetchIndustryList() {
  const list = await getIndustryApi('get-industry-data', null);
  return Array.isArray(list) ? list : [];
}

/** One industry part by route, or `null`. */
export function fetchIndustryPart(route) {
  return getIndustryApi(
    `get-industry-part-data?route=${q(route)}`,
    /no industrial part data found|not found/i,
  );
}

/** Design meta (meta_title/meta_description) by design route, or `null`. */
export function fetchDesignMeta(route) {
  return getIndustryApi(`design-meta-data?route=${q(route)}`, null);
}

/**
 * Loads an industry + part pair and makes sure the part belongs to that industry.
 * The backend looks a part up by its route alone, so before this any industry slug
 * worked (e.g. /industry/<anything>/drone-frame-prototype) and made duplicate pages.
 * A part under the wrong industry is 308-redirected to its real industry URL.
 */
export async function resolveIndustryPart(industryRoute, partRoute) {
  const [industryData, partData] = await Promise.all([
    fetchIndustry(industryRoute),
    fetchIndustryPart(partRoute),
  ]);
  if (!industryData || !partData) notFound();

  const partIndustryId = String(partData.industry_id ?? '');
  const industryId = String(industryData._id ?? '');
  if (partIndustryId && industryId && partIndustryId !== industryId) {
    const industries = await fetchIndustryList();
    const owner = industries.find((item) => String(item?._id) === partIndustryId);
    if (!owner?.route) notFound();
    permanentRedirect(`/industry/${owner.route}/${partRoute}`);
  }

  return { industryData, partData };
}
