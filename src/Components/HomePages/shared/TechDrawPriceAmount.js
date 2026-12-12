"use client";

import { usePricing } from "@/Components/Pricing/PricingProvider";

/** Live TechDraw / STEP→2D pipeline price from site-wide PricingProvider. */
export default function TechDrawPriceAmount({ as: Component = "strong", className, ...rest }) {
  const { drawingLabel } = usePricing();

  if (!drawingLabel) return null;

  return (
    <Component className={className} {...rest}>
      {drawingLabel}
    </Component>
  );
}
