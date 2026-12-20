import { unstable_cache } from 'next/cache'
import { BASE_URL } from '@/config'
import {
  getConverterPacksFromInfo,
  getSinglePriceLabelFromInfo,
  getLowestPackPerFileLabelFromInfo,
  buildConverterPricingDisplay,
  getConverterFreePlanSummary,
  getConverterFreePlanHeading,
} from '@/lib/converterPricing'

// Fallback when pricing-info cannot be loaded; live text follows the admin free plan.
const PRICING_NOTE = getConverterFreePlanSummary(null)
const PRICING_HEADING = getConverterFreePlanHeading(null)

/** Anonymous catalog UUID so public pricing-info can render in HTML without a browser session. */
const CONVERTER_CATALOG_UUID = 'cafec0de-0000-4000-8000-00000cad0001'

/** pricing-info without the catalog visitor's own counts, safe to seed every visitor's first paint. */
function publicPricingInfo(info) {
  if (!info) return null
  return { ...info, credits: null, free_conversions_remaining: null }
}

function emptyPricing() {
  return {
    pricingInfo: null,
    packs: [],
    singlePriceLabel: '',
    singlePrice: 0,
    packPriceLabel: '',
    currency: 'USD',
    pricingNote: PRICING_NOTE,
    pricingHeading: PRICING_HEADING,
    // Price unknown: JSON-LD omits the Offer instead of claiming the tool is free.
    offers: null,
  }
}

async function fetchPublicConverterPricingInfo() {
  if (!BASE_URL) throw new Error('App API URL is not configured.')
  const res = await fetch(`${BASE_URL}/v1/cad/converter/pricing-info`, {
    headers: {
      Accept: 'application/json',
      'user-uuid': CONVERTER_CATALOG_UUID,
    },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(5000),
  })
  const payload = await res.json()
  if (!payload?.meta?.success) {
    throw new Error(payload?.meta?.message || 'Failed to load converter pricing.')
  }
  return payload.data
}

async function loadConverterPricingForRender() {
  try {
    const info = await fetchPublicConverterPricingInfo()
    const packs = getConverterPacksFromInfo(info)
    const display = buildConverterPricingDisplay(info?.pricing)
    const singlePriceLabel = getSinglePriceLabelFromInfo(info)
    const packPriceLabel = getLowestPackPerFileLabelFromInfo(info)
    const singlePrice = Number(display.total) || 0
    const currency = display.currency || 'USD'
    const pricingNote = getConverterFreePlanSummary(info)

    return {
      pricingInfo: publicPricingInfo(info),
      packs,
      singlePriceLabel,
      singlePrice,
      packPriceLabel,
      currency,
      pricingNote,
      pricingHeading: getConverterFreePlanHeading(info),
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: currency,
        lowPrice: '0',
        highPrice: String(singlePrice || 0),
        description: pricingNote,
      },
    }
  } catch {
    return emptyPricing()
  }
}

export const getConverterPricingForRender = unstable_cache(
  loadConverterPricingForRender,
  ['converter-pricing-for-render-v3'],
  { revalidate: 300 },
)
