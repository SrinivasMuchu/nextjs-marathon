"use client";

import { usePricing } from "@/Components/Pricing/PricingProvider";

/**
 * Live admin TechDraw price. Reads from site-wide PricingProvider.
 * Optional `initialPrices` only used when the global store is still empty.
 */
export default function useTechDrawPriceDisplay(initialPrices) {
  const { drawing } = usePricing();
  if (drawing?.totalLabel) return drawing;
  return initialPrices || drawing;
}
