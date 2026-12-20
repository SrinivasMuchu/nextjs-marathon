import Industry from "@/Components/IndustriesPages/Industry";
import { ASSET_PREFIX_URL } from '@/config';
import { industryMetaDescription } from '@/lib/seo/listingCopy';
import { fetchIndustry, fetchIndustryMeta } from '@/lib/industryFetch';
import { notFound } from 'next/navigation';

// Only a real "not found" is a 404. Backend errors throw (cached page or 5xx), so
// Google does not drop the page during an outage.

export async function generateMetadata({ params }) {
  const industry = params['industry'];
  const meta = await fetchIndustryMeta(industry);
  if (!meta) notFound();

  const metaTitle = String(meta.meta_title || '').trim();
  const title = /\|\s*Marathon OS\s*$/i.test(metaTitle)
    ? metaTitle
    : `${metaTitle} | Marathon OS`;

  return {
    title,
    description: industryMetaDescription(meta),
    openGraph: {
      url: `/industry/${industry}`,
      images: [{
        url: `${ASSET_PREFIX_URL}logo-1.png`,
        width: 1200,
        height: 630,
        type: "image/png",
      }],
    },
    metadataBase: new URL("https://marathon-os.com"),
    alternates: {
      canonical: `/industry/${industry}`,
    },
  };
}

export default async function IndustryPage({ params }) {
  const industryData = await fetchIndustry(params.industry);
  if (!industryData) notFound();
  return <Industry industry={params.industry} industryData={industryData} />;
}
