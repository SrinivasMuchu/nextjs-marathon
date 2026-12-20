import React from "react";
import { buildWebApplicationJsonLd } from "@/lib/seo/webApplicationJsonLd";

/** Homepage-only WebApplication JSON-LD (site-wide feedback aggregateRating). */
export default function WebApplicationJsonLd({
  currency,
  singlePrice,
  drawingPrice,
  ratingSummary = null,
  pricingInfo = null,
}) {
  const schema = buildWebApplicationJsonLd({
    currency,
    singlePrice,
    drawingPrice,
    ratingSummary,
    pricingInfo,
  });

  return (
    <script
      id="json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
