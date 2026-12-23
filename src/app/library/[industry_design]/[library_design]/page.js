import dynamic from 'next/dynamic';

// three.js viewer: only needed with ?fileId, so keep it out of the listing page bundle.
const IndustryCadViewer = dynamic(() => import('@/Components/IndustryDesigns/IndustryCadViewer'));
import Library from '@/Components/Library/Library';
import { ASSET_PREFIX_URL } from '@/config';
import React from 'react';
import { fetchLibraryCategories } from '@/lib/libraryFetch';
import { permanentRedirect } from 'next/navigation';
import {
  resolveCategorySlugToName,
  normalizeLibraryTagSlug,
  getInvalidLibraryTagRedirectPath,
  getLibraryPath,
  getLibraryCanonicalAndRobots,
} from '@/common.helper';
import { categoryTagListingDescription } from '@/lib/seo/listingCopy';

export async function generateMetadata({ params, searchParams }) {
  const { industry_design, library_design } = params;
  const fileId = searchParams?.fileId;

  if (fileId) {
    return {
      title: `File Viewer – Instantly Open & Explore | Marathon OS`,
      description: `View files instantly with Marathon OS CAD Viewer. No software installation required—just upload, view, and explore complex 3D models in seconds.`,
      openGraph: {
        url: `/library/${industry_design}/${library_design}`,
        images: [{ url: `${ASSET_PREFIX_URL}logo-1.png`, width: 1200, height: 630, type: 'image/png' }],
      },
      metadataBase: new URL('https://marathon-os.com'),
      alternates: { canonical: `/library/${industry_design}/${library_design}` },
      robots: 'noindex, nofollow',
    };
  }

  // Throws on a backend error instead of rendering the page with the wrong title.
  const categories = await fetchLibraryCategories();
  const categoryName = resolveCategorySlugToName(industry_design, categories);
  const tagSlug = normalizeLibraryTagSlug(library_design);
  if (!tagSlug) {
    permanentRedirect(getInvalidLibraryTagRedirectPath(industry_design));
  }
  const tagLabel = tagSlug.replace(/-/g, ' ');
  if (!categoryName && !tagSlug) {
    return {
      title: 'CAD Design Library | Marathon OS',
      description: 'Browse Marathon OS\'s CAD Design Library.',
      metadataBase: new URL('https://marathon-os.com'),
      alternates: { canonical: getLibraryPath({ categoryName: categoryName || undefined, tagName: tagSlug || undefined }) },
    };
  }

  const pageNum = parseInt(searchParams?.page, 10) || 1;
  const title = categoryName && tagLabel
    ? `${tagLabel} in ${categoryName} 3D CAD Models | Marathon OS${pageNum > 1 ? ` - Page ${pageNum}` : ''}`
    : [categoryName, tagLabel].filter(Boolean).join(' – ') + ' – Library | Marathon OS';

  const path = getLibraryPath({ categoryName: categoryName || undefined, tagName: tagSlug || undefined });
  const { canonicalPath, robots, prevPath, nextPath } = getLibraryCanonicalAndRobots({
    path,
    searchParams: searchParams ?? {},
  });

  const description = categoryName && tagLabel
    ? categoryTagListingDescription(tagLabel, categoryName)
    : `Browse 3D CAD models in ${categoryName || 'the library'}${tagLabel ? ` tagged with ${tagLabel}` : ''}.`;

  const base = 'https://marathon-os.com';
  const linkOther = [];
  if (prevPath) linkOther.push({ rel: 'prev', url: `${base}${prevPath}` });
  if (nextPath) linkOther.push({ rel: 'next', url: `${base}${nextPath}` });

  return {
    title,
    description,
    openGraph: {
      url: canonicalPath,
      images: [{ url: `${ASSET_PREFIX_URL}logo-1.png`, width: 1200, height: 630, type: 'image/png' }],
    },
    ...(robots && { robots: { index: false, follow: true } }),
    metadataBase: new URL(base),
    alternates: { canonical: canonicalPath },
    ...(linkOther.length > 0 && { icons: { other: linkOther } }),
  };
}

export default async function LibraryTwoSegmentPage({ params, searchParams }) {
  const { industry_design, library_design } = params;
  const fileId = searchParams?.fileId;

  if (fileId) {
    return <IndustryCadViewer designId={params} type="library" />;
  }

  // Throws on a backend error instead of rendering the page with the wrong title.
  const categories = await fetchLibraryCategories();
  const categoryName = resolveCategorySlugToName(industry_design, categories);
  const tagSlug = normalizeLibraryTagSlug(library_design);
  if (!tagSlug) {
    permanentRedirect(getInvalidLibraryTagRedirectPath(industry_design));
  }

  const merged = { ...searchParams, category: categoryName || undefined, tags: tagSlug };
  return (
    <div>
      <Library searchParams={merged} />
    </div>
  );
}
