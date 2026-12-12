"use client";

import { usePricing } from "@/Components/Pricing/PricingProvider";

/**
 * @deprecated Use usePricing().pricingInfo — kept so older converter widgets keep working.
 */
export function useConverterPricingSeed() {
  return usePricing().pricingInfo;
}

/**
 * @deprecated Root layout now wraps with PricingProvider. This is a no-op pass-through.
 */
export function ConverterPricingSeedProvider({ children }) {
  return children;
}
