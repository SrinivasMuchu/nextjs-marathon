import { fetchTechDrawPriceDisplay } from "@/api/cadDrawingPipelineApi";
import { getPublicRatingSummary } from "@/api/feedbackQuotesApi";
import { getConverterPricingForRender } from "@/lib/converterPricingServer";
import { buildHomeFaqItems } from "@/data/homeFaqs";
import FaqPageJsonLd from "@/Components/JsonLdSchemas/FaqPageJsonLd";
import WebApplicationJsonLd from "@/Components/JsonLdSchemas/WebApplicationJsonLd";
import {
  buildConverterPricingDisplay,
  getSinglePriceLabelFromInfo,
} from "@/lib/converterPricing";
import HomeHero from "./HomeHero";

export default async function HomeLandingNew() {
  // Public (visitor-neutral) pricing so the home page can be cached and Googlebot
  // sees real prices. PricingProvider refetches the visitor's own counts in the browser.
  const [drawingPrices, { pricingInfo: converterInfo }, ratingSummary] = await Promise.all([
    fetchTechDrawPriceDisplay(),
    getConverterPricingForRender(),
    // Site-wide honest average of every public feedback rating (lows included).
    getPublicRatingSummary(),
  ]);
  const drawingLabel = drawingPrices?.totalLabel || "";
  const faqSchemaData = buildHomeFaqItems({
    converterInfo,
    drawingLabel,
  });

  const display = buildConverterPricingDisplay(converterInfo?.pricing);
  const singleFromLabel = getSinglePriceLabelFromInfo(converterInfo);
  const singlePrice =
    Number(display?.total) > 0
      ? Number(display.total)
      : Number(String(singleFromLabel || "").replace(/[^0-9.]/g, "")) || 0;

  return (
    <>
      <WebApplicationJsonLd
        currency={display?.currency || drawingPrices?.currency || "USD"}
        singlePrice={singlePrice}
        drawingPrice={drawingPrices?.total}
        ratingSummary={ratingSummary}
        pricingInfo={converterInfo}
      />
      <FaqPageJsonLd faqSchemaData={faqSchemaData} />
      <HomeHero initialDrawingPrices={drawingPrices} initialConverterInfo={converterInfo} />
    </>
  );
}
