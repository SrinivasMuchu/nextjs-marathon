"use client";

import { usePricing } from "@/Components/Pricing/PricingProvider";

/** Live converter single-download price from site-wide PricingProvider. */
export default function ConverterPriceAmount({ as: Component = "strong", className, ...rest }) {
  const { priceLabel } = usePricing();

  if (!priceLabel) return null;

  return (
    <Component className={className} {...rest}>
      {priceLabel}
    </Component>
  );
}
