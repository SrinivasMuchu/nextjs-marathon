import CadHomeDesign from '@/Components/CadUploadingHome/CadHomeDesign/CadHomeDesign';
import ConvertPairPage from '@/Components/CadUploadingHome/CadFileConversion/ConvertPairPage';
import FaqPageJsonLd from '@/Components/JsonLdSchemas/FaqPageJsonLd';
import ToolPageJsonLd from '@/Components/JsonLdSchemas/ToolPageJsonLd';
import SoftwareApplicationJsonLd from '@/Components/JsonLdSchemas/SoftwareApplicationJsonLd';
import { getConverterFaqQuestions, getViewerFaqQuestions, withConverterFaqPrice } from '@/data/cadToolFaqs';
import { getConverterPairMetadata, getUniquePairPage } from '@/data/converterPairUniquePages';
import { getConverterPricingForRender } from '@/lib/converterPricingServer';
import { getPublicRatingSummary } from '@/api/feedbackQuotesApi';
import { IMAGEURLS } from '@/config';
import { buildPageMetadata } from '@/lib/seo/pageMetadata';
import { applyConverterFreePlanText } from '@/lib/converterPricing';
import { converterTypes } from '@/common.helper';
import {
  CAD_VIEWER_FORMAT_SLUGS,
  getViewerPageMetadata,
  isCadViewerFormatSlug,
} from '@/data/cadFormatViewerPages';
import { notFound } from 'next/navigation';

const BASE_URL = 'https://marathon-os.com';

const CONVERTER_META_TO_PHRASE = {
  brep: 'BREP online for Open CASCADE workflows',
  brp: 'BREP online for Open CASCADE workflows',
  iges: 'IGES online for legacy CAD and surface exchange',
  igs: 'IGES online for legacy CAD and surface exchange',
  obj: 'OBJ online for visualization and mesh workflows',
  ply: 'PLY online for 3D scanning and colored meshes',
  stl: 'STL online for 3D printing and slicing',
  off: 'OFF online for computational mesh workflows',
  '3dm': '3DM online for Rhino and Grasshopper workflows',
  '3mf': '3MF online for PrusaSlicer, Bambu Studio and Cura',
  step: 'STEP online for mechanical CAD workflows',
  stp: 'STEP online for mechanical CAD workflows',
  dxf: 'DXF online for CAD, CAM and CNC exchange',
  dwg: 'DWG online for native AutoCAD editing',
};

const CONVERTER_OG_IMAGES = {
  'step-to-3dm': IMAGEURLS.ogStepTo3dm,
  'step-to-3mf': IMAGEURLS.ogStepTo3mf,
  'step-to-brep': IMAGEURLS.ogStepToBrep,
  'step-to-iges': IMAGEURLS.ogStepToIges,
  'step-to-obj': IMAGEURLS.ogStepToObj,
  'step-to-off': IMAGEURLS.ogStepToOff,
  'step-to-ply': IMAGEURLS.ogStepToPly,
  'step-to-stl': IMAGEURLS.ogStepToStl,
  'stl-to-step': IMAGEURLS.ogStlToStep,
  'stl-to-3dm': IMAGEURLS.ogStlTo3dm,
  'stl-to-3mf': IMAGEURLS.ogStlTo3mf,
  'stl-to-brep': IMAGEURLS.ogStlToBrep,
  'stl-to-iges': IMAGEURLS.ogStlToIges,
  'stl-to-obj': IMAGEURLS.ogStlToObj,
  'stl-to-off': IMAGEURLS.ogStlToOff,
  'stl-to-ply': IMAGEURLS.ogStlToPly,
  'iges-to-3dm': IMAGEURLS.ogIgesTo3dm,
  'iges-to-3mf': IMAGEURLS.ogIgesTo3mf,
  'iges-to-brep': IMAGEURLS.ogIgesToBrep,
  'iges-to-obj': IMAGEURLS.ogIgesToObj,
  'iges-to-off': IMAGEURLS.ogIgesToOff,
  'iges-to-ply': IMAGEURLS.ogIgesToPly,
  'iges-to-step': IMAGEURLS.ogIgesToStep,
  'iges-to-stl': IMAGEURLS.ogIgesToStl,
  '3mf-to-3dm': IMAGEURLS.og3mfTo3dm,
  '3mf-to-brep': IMAGEURLS.og3mfToBrep,
  '3mf-to-iges': IMAGEURLS.og3mfToIges,
  '3mf-to-obj': IMAGEURLS.og3mfToObj,
  '3mf-to-off': IMAGEURLS.og3mfToOff,
  '3mf-to-ply': IMAGEURLS.og3mfToPly,
  '3mf-to-step': IMAGEURLS.og3mfToStep,
  '3mf-to-stl': IMAGEURLS.og3mfToStl,
};

function getConverterMetaToPhrase(to) {
  const key = String(to || '').toLowerCase();
  return CONVERTER_META_TO_PHRASE[key] || `${String(to || '').toUpperCase()} online`;
}

function parseCadFileFromSegment(segment) {
  if (!segment || typeof segment !== 'string') return null;
  const match = segment.match(/^(.+)-file-viewer$/);
  return match ? match[1].toLowerCase() : segment.toLowerCase();
}

export async function generateMetadata({ params }) {
  const segment = params?.tool ?? '';
  const isViewer = /^.+-file-viewer$/.test(segment);
  const isConvert = segment.startsWith('convert-');
  const conversion = isConvert ? segment.slice(8) : '';

  if (isViewer) {
    const cadFile = parseCadFileFromSegment(segment);
    if (!cadFile || !isCadViewerFormatSlug(cadFile)) return { title: 'Not Found' };
    const meta = getViewerPageMetadata(cadFile);
    if (!meta) return { title: 'Not Found' };

    return buildPageMetadata({
      title: meta.title,
      description: meta.description,
      canonicalPath: meta.canonicalPath,
      pageUrl: meta.canonicalUrl,
      extra: {
        alternates: { canonical: meta.canonicalUrl },
      },
    });
  }

  if (isConvert && converterTypes.some((type) => type.path === `/${conversion}`)) {
    const pairMeta = getConverterPairMetadata(conversion);
    const [from, to] = conversion.split('-to-');
    const fromUpper = from?.toUpperCase() ?? '';
    const toUpper = to?.toUpperCase() ?? '';
    const canonical = `/tools/convert-${conversion}`;
    // Cached public pricing-info (5 min): titles follow the admin's active free plan.
    const { pricingInfo } = await getConverterPricingForRender();
    const title = applyConverterFreePlanText(
      pairMeta?.title || `Convert ${fromUpper} to ${toUpper} Online – First 2 Free | Marathon OS`,
      pricingInfo,
    );
    const description = applyConverterFreePlanText(
      pairMeta?.description || `Convert ${fromUpper} files to ${getConverterMetaToPhrase(to)}. Secure uploads, files up to 300 MB, first 2 conversions free, and no software required.`,
      pricingInfo,
    );

    return buildPageMetadata({
      title,
      description,
      canonicalPath: canonical,
      image: CONVERTER_OG_IMAGES[conversion],
    });
  }

  return { title: 'Not Found' };
}

export default async function ToolPage({ params }) {
  const segment = params?.tool ?? '';
  const isViewer = /^.+-file-viewer$/.test(segment);
  const isConvert = segment.startsWith('convert-');
  const conversion = isConvert ? segment.slice(8) : '';

  if (isViewer) {
    const cadFile = parseCadFileFromSegment(segment);
    if (!cadFile || !CAD_VIEWER_FORMAT_SLUGS.includes(cadFile)) return notFound();
    const meta = getViewerPageMetadata(cadFile);
    if (!meta) return notFound();

    const cadTypeLabel = meta.breadcrumbLabel || `${String(cadFile).toUpperCase()} CAD Viewer`;
    const viewerFaqs = getViewerFaqQuestions(cadFile);

    return (
      <>
        <FaqPageJsonLd faqSchemaData={viewerFaqs} />
        <ToolPageJsonLd
          name={`Marathon OS ${meta.formatName} Viewer`}
          url={meta.canonicalUrl}
          description={meta.description}
          breadcrumbLinks={[
            { label: 'Tools', href: '/tools' },
            { label: 'CAD Viewer', href: '/tools/3d-cad-viewer' },
            { label: cadTypeLabel },
          ]}
        />
        <CadHomeDesign type={true} cadType={cadFile} skipPageJsonLd skipBreadcrumbSchema />
      </>
    );
  }

  if (isConvert) {
    if (!converterTypes.some((type) => type.path === `/${conversion}`)) return notFound();
    const uniquePage = getUniquePairPage(conversion);
    const pairMeta = getConverterPairMetadata(conversion);
    const [from, to] = conversion.split('-to-');
    const fromUpper = from?.toUpperCase() ?? '';
    const toUpper = to?.toUpperCase() ?? '';
    const [pricing, ratingSummary] = await Promise.all([
      getConverterPricingForRender(),
      // Family average (e.g. stl-to-step → mesh_to_solid) shared across sibling converters.
      getPublicRatingSummary({ route: conversion }),
    ]);
    const pricingInfo = pricing.pricingInfo;
    const softwareName = applyConverterFreePlanText(
      pairMeta?.title || `${fromUpper} to ${toUpper} Converter`,
      pricingInfo,
    );
    const softwareUrl = `${BASE_URL}/tools/convert-${conversion}`;
    const softwareDescription = applyConverterFreePlanText(
      pairMeta?.description || uniquePage?.heroIntro,
      pricingInfo,
    );
    const converterFaqs = withConverterFaqPrice(
      getConverterFaqQuestions(conversion),
      pricing.singlePriceLabel,
      pricing.packPriceLabel,
      pricingInfo,
    );

    return (
      <>
        <FaqPageJsonLd faqSchemaData={converterFaqs} />
        <SoftwareApplicationJsonLd
          name={softwareName}
          url={softwareUrl}
          description={softwareDescription}
          offers={pricing.offers}
          applicationCategory="DesignApplication"
          ratingSummary={ratingSummary}
        />
        <ConvertPairPage conversionParams={conversion} />
      </>
    );
  }

  return notFound();
}
