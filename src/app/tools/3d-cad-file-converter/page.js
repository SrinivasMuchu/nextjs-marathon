import CadFileConversionHome from '@/Components/CadUploadingHome/CadFileConversion/CadFileConversionHome';
import ToolPageJsonLd from '@/Components/JsonLdSchemas/ToolPageJsonLd';
import StickyCadStrip from '@/Components/CadServicesBanners/StickyCadStrip';
import { buildPageMetadata } from '@/lib/seo/pageMetadata';
import { CONVERTER_HUB_PAGE } from '@/data/converterHubPage';
import { getConverterPricingForRender } from '@/lib/converterPricingServer';
import { applyConverterFreePlanText } from '@/lib/converterPricing';
import React from 'react';

const CANONICAL_URL = 'https://marathon-os.com/tools/3d-cad-file-converter';

export async function generateMetadata() {
  // Cached public pricing-info (5 min): the title follows the admin's active free plan.
  const { pricingInfo } = await getConverterPricingForRender();
  return buildPageMetadata({
    title: applyConverterFreePlanText(CONVERTER_HUB_PAGE.meta.title, pricingInfo),
    description: CONVERTER_HUB_PAGE.meta.description,
    canonicalPath: '/tools/3d-cad-file-converter',
    pageUrl: CANONICAL_URL,
    extra: {
      alternates: { canonical: CANONICAL_URL },
    },
  });
}

async function page() {
  const pricing = await getConverterPricingForRender();

  return (
    <>
      <ToolPageJsonLd
        name="Online 3D CAD file converter"
        url={CANONICAL_URL}
        description={CONVERTER_HUB_PAGE.meta.description}
        offers={pricing.offers}
        breadcrumbLinks={[
          { label: 'Tools', href: '/tools' },
          { label: '3D CAD File Converter', href: '/tools/3d-cad-file-converter' },
        ]}
      />
      <CadFileConversionHome skipBreadcrumbSchema />
      <StickyCadStrip />
    </>
  );
}

export default page;
