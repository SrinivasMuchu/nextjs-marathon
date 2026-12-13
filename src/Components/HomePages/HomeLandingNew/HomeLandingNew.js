import { cookies } from "next/headers";
import { fetchTechDrawPriceDisplay } from "@/api/cadDrawingPipelineApi";
import { getPublicRatingSummary } from "@/api/feedbackQuotesApi";
import { BASE_URL } from "@/config";
import { buildHomeFaqItems } from "@/data/homeFaqs";
import FaqPageJsonLd from "@/Components/JsonLdSchemas/FaqPageJsonLd";
import WebApplicationJsonLd from "@/Components/JsonLdSchemas/WebApplicationJsonLd";
import {
  buildConverterPricingDisplay,
  getSinglePriceLabelFromInfo,
} from "@/lib/converterPricing";
import HomeHero from "./HomeHero";

async function loadConverterPricing(uuid) {
  if (!uuid || !BASE_URL) return null;
  try {
    const res = await fetch(`${BASE_URL}/v1/cad/converter/pricing-info`, {
      headers: { Accept: "application/json", "user-uuid": uuid },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.meta?.success ? data.data : null;
  } catch {
    return null;
  }
}

export default async function HomeLandingNew() {
  const uuid = cookies().get("uuid")?.value || "";
  const [drawingPrices, converterInfo, ratingSummary] = await Promise.all([
    fetchTechDrawPriceDisplay(),
    loadConverterPricing(uuid),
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
      />
      <FaqPageJsonLd faqSchemaData={faqSchemaData} />
      <HomeHero initialDrawingPrices={drawingPrices} initialConverterInfo={converterInfo} />
    </>
  );
}
