"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  applyConverterFreePlanText,
  fetchConverterPricingInfo,
  getLowestPackPerFileLabelFromInfo,
  getSinglePriceLabelFromInfo,
} from "@/lib/converterPricing";
import {
  fetchTechDrawPriceDisplay,
  getTechDrawPriceDisplay,
} from "@/api/cadDrawingPipelineApi";
import { getConverterFaqQuestions, withConverterFaqPrice } from "@/data/cadToolFaqs";

const PricingContext = createContext(null);

const EMPTY_DRAWING = getTechDrawPriceDisplay();

function fromConverterInfo(info) {
  return {
    pricingInfo: info || null,
    singlePriceLabel: getSinglePriceLabelFromInfo(info) || "",
    packPriceLabel: getLowestPackPerFileLabelFromInfo(info) || "",
  };
}

/**
 * Site-wide live pricing. Seeded from the root layout (SSR), then refreshed once
 * on the client so every page shares the same admin converter + drawing prices.
 */
export function PricingProvider({
  pricingInfo: initialConverterInfo = null,
  drawingPrices: initialDrawingPrices = null,
  children,
}) {
  const [converter, setConverter] = useState(() => fromConverterInfo(initialConverterInfo));
  const [drawing, setDrawing] = useState(() => initialDrawingPrices || EMPTY_DRAWING);

  useEffect(() => {
    if (initialConverterInfo) setConverter(fromConverterInfo(initialConverterInfo));
  }, [initialConverterInfo]);

  useEffect(() => {
    if (initialDrawingPrices) setDrawing(initialDrawingPrices);
  }, [initialDrawingPrices]);

  useEffect(() => {
    let cancelled = false;

    const loadConverter = () => {
      fetchConverterPricingInfo()
        .then((info) => {
          if (!cancelled && info) setConverter(fromConverterInfo(info));
        })
        .catch(() => {});
    };

    loadConverter();
    // Retry after anonymous uuid is written.
    const timer = setTimeout(loadConverter, 400);

    fetchTechDrawPriceDisplay()
      .then((next) => {
        if (!cancelled && next) setDrawing(next);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const value = useMemo(
    () => ({
      pricingInfo: converter.pricingInfo,
      singlePriceLabel: converter.singlePriceLabel,
      packPriceLabel: converter.packPriceLabel,
      /** Alias used by older converter marketing copy. */
      priceLabel: converter.singlePriceLabel,
      drawing,
      drawingLabel: drawing?.totalLabel || "",
      drawingTotal: Number(drawing?.total) || 0,
      drawingCurrency: drawing?.currency || "USD",
    }),
    [converter, drawing],
  );

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
}

const EMPTY_PRICING = {
  pricingInfo: null,
  singlePriceLabel: "",
  packPriceLabel: "",
  priceLabel: "",
  drawing: EMPTY_DRAWING,
  drawingLabel: "",
  drawingTotal: 0,
  drawingCurrency: "USD",
};

/** Read site-wide converter + drawing prices. Safe outside the provider (returns empty labels). */
export function usePricing() {
  return useContext(PricingContext) || EMPTY_PRICING;
}

/** FAQ list for a converter pair with live {{price}} / {{packPrice}} tokens filled. */
export function useConverterFaqs(conversionKey) {
  const { singlePriceLabel, packPriceLabel, pricingInfo } = usePricing();
  return useMemo(
    () =>
      withConverterFaqPrice(
        getConverterFaqQuestions(conversionKey),
        singlePriceLabel,
        packPriceLabel,
        pricingInfo,
      ),
    [conversionKey, singlePriceLabel, packPriceLabel, pricingInfo],
  );
}

/** Shared free-then-paid sentence used across converter heroes. */
export function useConverterPriceSentence() {
  const { singlePriceLabel, packPriceLabel, pricingInfo } = usePricing();
  const paid = singlePriceLabel ? `${singlePriceLabel} or ` : "";
  return {
    priceLabel: singlePriceLabel,
    packPriceLabel,
    paid,
    priceSentence: applyConverterFreePlanText(
      `First 2 files free, any size up to 300 MB. After that, ${paid}1 credit per file.`,
      pricingInfo,
    ),
  };
}
