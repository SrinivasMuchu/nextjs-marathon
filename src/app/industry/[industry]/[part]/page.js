import IndustryParts from '@/Components/IndustryParts/IndustryParts';
import { ASSET_PREFIX_URL } from '@/config';
import { partMetaDescription } from '@/lib/seo/listingCopy';
import { resolveIndustryPart } from '@/lib/industryFetch';

function labelFromSlug(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function generateMetadata({ params }) {
  const industry = params['industry'];
  const part = params['part'];
  // 404s on a real "not found", redirects a part listed under the wrong industry,
  // and throws (cached page / 5xx) on backend errors.
  const { industryData, partData } = await resolveIndustryPart(industry, part);
  const partName = partData.part_name || labelFromSlug(part);
  const industryName = industryData.industry || labelFromSlug(industry);
  const shortDescription = partData.short_description || '';

  return {
    title: `${partName} CAD Viewer | ${industryName} | Marathon OS`,
    description: partMetaDescription({ partName, industryName, shortDescription }),
    openGraph: {
      url: `/industry/${industry}/${part}`,
      images: [
        {
          url: `${ASSET_PREFIX_URL}logo-1.png`,
          width: 1200,
          height: 630,
          type: "image/png",
        },
      ],
    },
    metadataBase: new URL("https://marathon-os.com"),
    alternates: {
      canonical: `/industry/${industry}/${part}`,
    },
  };
}

async function IndustryPart({ params }) {
  const industry = params.industry;
  const part = params.part;
  const { industryData, partData } = await resolveIndustryPart(industry, part);

  const combinedData = {
    ...industryData,
    ...partData,
    industry_description: industryData.description || '',
    industry_usage: industryData.usage || '',
  };

  return (
    <IndustryParts 
      industry={industry} 
      part_name={part} 
      industryData={combinedData} 
    />
  );
}

export default IndustryPart;
