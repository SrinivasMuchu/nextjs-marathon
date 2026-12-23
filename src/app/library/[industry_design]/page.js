import IndustryDesign from '@/Components/IndustryDesigns/IndustryDesign';
import Library from '@/Components/Library/Library';
import { ASSET_PREFIX_URL } from '@/config';
import { notFound } from 'next/navigation';
import { resolveCategorySlugToName, getLibraryPath, getLibraryCanonicalAndRobots } from '@/common.helper';
import { buildLibraryDetailMetadata, buildPageMetadata } from '@/lib/seo/pageMetadata';
import { formatLibraryFacetLabel } from '@/lib/seo/libraryLabels';
import { categoryListingDescription } from '@/lib/seo/listingCopy';
import { LIBRARY_CATEGORY_PAGES } from '@/data/libraryPage';
import { fetchLibraryCategories, fetchLibraryDesign } from '@/lib/libraryFetch';

export const revalidate = 60;

/** Design routes contain a MongoDB ObjectId (24 hex chars); category slugs do not. Use this to differentiate. */
function isDesignRoute(segment) {
  return typeof segment === 'string' && /[a-f0-9]{24}/i.test(segment);
}

export async function generateMetadata({ params, searchParams }) {
  const segment = params?.industry_design;

  if (isDesignRoute(segment)) {
    // Has Mongo ID → design route. Only a real "not found" is a 404; other errors throw.
    const designWrapper = await fetchLibraryDesign(segment);
    if (!designWrapper) notFound();
    const design = designWrapper.response;
    const productName = design.page_title || design.part_name || '3D CAD Model';
    const { title, description } = buildLibraryDetailMetadata(
      productName,
      design.file_type,
      {
        categoryLabels: design.category_labels,
        tagLabels: design.tag_labels,
        route: segment,
        pageDescription: design.page_description,
      }
    );

    return buildPageMetadata({
      title,
      description,
      canonicalPath: `/library/${segment}`,
    });
  }

  // No Mongo ID → category slug → resolve via categories (throws if they can't be loaded)
  const categories = await fetchLibraryCategories();
  const categoryName = resolveCategorySlugToName(segment, categories);
  if (!categoryName) notFound();

  const page = parseInt(searchParams?.page, 10) || 1;
  const pageConfig = LIBRARY_CATEGORY_PAGES[segment];
  const categoryLabel = formatLibraryFacetLabel(categoryName);
  const title =
    (pageConfig?.title ||
      `${categoryLabel} 3D CAD Models to Preview & Download | Marathon OS`) +
    (page > 1 ? ` - Page ${page}` : '');
  const description =
    pageConfig?.description ||
    categoryListingDescription(categoryLabel);

  const path = getLibraryPath({ categoryName });
  const { canonicalPath, robots, prevPath, nextPath } = getLibraryCanonicalAndRobots({
    path,
    searchParams: searchParams ?? {},
  });

  const base = 'https://marathon-os.com';
  const linkOther = [];
  if (prevPath) linkOther.push({ rel: 'prev', url: `${base}${prevPath}` });
  if (nextPath) linkOther.push({ rel: 'next', url: `${base}${nextPath}` });

  return {
    title,
    description,
    ...(robots && { robots: { index: false, follow: true } }),
    openGraph: {
      url: canonicalPath,
      images: [{ url: `${ASSET_PREFIX_URL}logo-1.png`, width: 1200, height: 630, type: 'image/png' }],
    },
    metadataBase: new URL(base),
    alternates: { canonical: canonicalPath },
    ...(linkOther.length > 0 && { icons: { other: linkOther } }),
  };
}

export default async function LibrarySegmentPage({ params, searchParams }) {
  const segment = params?.industry_design;

  if (isDesignRoute(segment)) {
    // Has Mongo ID → design route. Only a real "not found" is a 404; other errors throw.
    const designData = await fetchLibraryDesign(segment);
    if (!designData) notFound();
    return <IndustryDesign design={segment} designData={designData} type="library" />;
  }

  // No Mongo ID → category slug → resolve via categories (throws if they can't be loaded)
  const categories = await fetchLibraryCategories();
  const categoryName = resolveCategorySlugToName(segment, categories);
  if (!categoryName) notFound();

  // Merge URL query params with category from path (path segment is not in searchParams)
  const pageConfig = LIBRARY_CATEGORY_PAGES[segment];
  const queryParams = searchParams ?? {};
  const merged = {
    ...queryParams,
    category: categoryName,
    libraryPageVariant: pageConfig ? 'category' : undefined,
    libraryPageSlug: pageConfig ? segment : undefined,
  };
  return (
    <div>
      <Library searchParams={merged} pageConfig={pageConfig || null} />
    </div>
  );
}
