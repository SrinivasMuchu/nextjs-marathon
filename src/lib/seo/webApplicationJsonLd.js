import { buildAggregateRatingSchema } from "@/api/feedbackQuotesApi";

const SITE = "https://marathon-os.com";
const ORG_ID = `${SITE}/#organization`;

/**
 * Homepage WebApplication JSON-LD (offers + optional site-wide feedback aggregateRating).
 * Tool pages use SoftwareApplicationJsonLd with family-scoped ratings instead.
 */
export function buildWebApplicationJsonLd({
  currency = "USD",
  singlePrice,
  drawingPrice,
  ratingSummary = null,
} = {}) {
  const offers = [
    {
      "@type": "Offer",
      name: "First 2 file conversions",
      price: "0",
      priceCurrency: currency,
    },
  ];
  if (Number(singlePrice) > 0) {
    offers.push({
      "@type": "Offer",
      name: "Single conversion download",
      price: String(singlePrice),
      priceCurrency: currency,
    });
  }
  if (Number(drawingPrice) > 0) {
    offers.push({
      "@type": "Offer",
      name: "STEP to 2D drawing set",
      price: String(drawingPrice),
      priceCurrency: currency,
    });
  }

  const aggregateRating = buildAggregateRatingSchema(ratingSummary) || undefined;

  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Marathon OS",
    url: `${SITE}/`,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any (web browser)",
    description:
      "Online CAD tools to convert STEP, STL, 3MF, IGES, OBJ, 3DM, BREP, PLY, OFF, DXF and DWG files, view CAD models in 3D, extract a BOM and turn STEP models into 2D drawings.",
    offers,
    ...(aggregateRating ? { aggregateRating } : {}),
    publisher: { "@id": ORG_ID },
  };
}
