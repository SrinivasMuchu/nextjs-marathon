"use client";

import { usePricing } from "@/Components/Pricing/PricingProvider";

/** @deprecated Prefer usePricing() — kept for existing call sites. */
export default function useConverterPriceDisplay(initialLabel = "") {
  const { priceLabel, packPriceLabel } = usePricing();
  return {
    priceLabel: priceLabel || initialLabel || "",
    packPriceLabel,
  };
}
