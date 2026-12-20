import IndustryDesign from '@/Components/IndustryDesigns/IndustryDesign';
import { ASSET_PREFIX_URL } from '@/config';
import { fetchDesignMeta } from '@/lib/industryFetch';
import { fetchLibraryDesign } from '@/lib/libraryFetch';
import { notFound } from 'next/navigation';

// This page shows the same design as /library/<design>, so its canonical points
// there (one indexable URL per design). Only a real "not found" is a 404.

export async function generateMetadata({ params }) {
  const { design, industry, part } = params;
  const designData = await fetchDesignMeta(design);
  if (!designData) notFound();

  return {
    title: `${designData.meta_title} | Marathon OS`,
    description: designData.meta_description,
    openGraph: {
      url: `/library/${design}`,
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
      canonical: `/library/${design}`,
    },
  };
}

export default async function PartDesigns({ params }) {
  // Same route value the library page uses (the backend treats both params alike).
  const data = await fetchLibraryDesign(params.design);
  if (!data) notFound();

  const normalizedData = {
    ...data,
    report: data.report || { cad_report: null },
  };

  return <IndustryDesign design={params} designData={normalizedData} />;
}
