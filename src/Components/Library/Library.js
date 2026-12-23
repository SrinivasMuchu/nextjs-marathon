
import React from 'react';
import axios from 'axios';
import { notFound } from 'next/navigation';
import { BASE_URL, DESIGN_GLB_PREFIX_URL } from '@/config';
import { fetchCadTagsByRank, fetchLibraryFiltersTagsPage, TAGS_PAGE_SIZE } from '@/api/cadTagsApi';
import { fetchLibraryClusters } from '@/api/libraryClustersApi';
import { buildLibraryDesignsParams } from '@/api/libraryDesignsApi';
import {
  formatLibraryResultsCount,
  getLibraryPaginationWindow,
  hasLibraryNarrowingFilters,
} from '@/utils/libraryPagination';
import Image from 'next/image';
import styles from './Library.module.css';
import { textLettersLimit } from '@/common.helper';
import Link from 'next/link';
import HomeTopNav from '../HomePages/HomepageTopNav/HomeTopNav';
import Footer from '../HomePages/Footer/Footer';
import LibraryLayoutWithFilters from './LibraryLayoutWithFilters';
import SortBySelect from './SortBySelect';
import ServerBreadCrumbs from '../CommonJsx/ServerBreadCrumbs';
import DesignStats from '../CommonJsx/DesignStats';
import DesignDetailsStats from '../CommonJsx/DesignDetailsStats';
import HoverImageSequence from '../CommonJsx/RotatedImages';
import LeftRightBanner from '../CommonJsx/Adsense/AdsBanner';
import { cookies } from 'next/headers';
import LibraryListingPageJsonLd from '../JsonLdSchemas/LibraryListingPageJsonLd';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import { getLibraryPath, getLibraryPathWithQuery } from '@/common.helper';
import { formatLibraryFacetLabel } from '@/lib/seo/libraryLabels';
import {
  categoryHeroDescription,
  categoryTagHeroDescription,
  tagHeroDescription,
} from '@/lib/seo/listingCopy';
import { inferLibraryOutput, libraryOutputToApiFilters } from '@/data/libraryOutput';
import LibraryProductCard from './LibraryProductCard';
import LibraryHireCtaCard from './LibraryHireCtaCard';
import LibraryConversionNudge from './LibraryConversionNudge';
import LibraryHeroSearch from './LibraryHeroSearch';
// import LibraryHubCards from './LibraryHubCards';
import LibraryCategoryScroller from './LibraryCategoryScroller';
import LibraryDiscoverySections from './LibraryDiscoverySections';
import { getLibraryClusterPath, getLibraryClustersPath } from '@/api/libraryClustersApi';
import {
  LIBRARY_DEFAULT_H1,
  LIBRARY_DEFAULT_INTRO,
  LIBRARY_DEFAULT_DESCRIPTION,
  LIBRARY_HUB_H1,
  LIBRARY_HUB_INTRO,
  LIBRARY_HUB_SEARCH_PLACEHOLDER,
  LIBRARY_3D_HUB_CARDS,
} from '@/data/libraryPage';

const SITE_LIST_ORIGIN = 'https://marathon-os.com';

/** Build library URL (path for category/tag/cluster + query for search, page, sort, etc.). */
function buildLibraryHref(params) {
  const query = {
    search: params.search,
    page: params.page,
    sort: params.sort,
    recency: params.recency,
    free_paid: params.free_paid,
    file_format: params.file_format,
    output: params.output,
    two_dims: params.two_dims,
  };

  if (params.cluster_slug) {
    const path = getLibraryClusterPath(
      { cluster_slug: params.cluster_slug },
      '3d'
    );
    const searchParams = new URLSearchParams();
    if (query.search) searchParams.set('search', query.search);
    if (query.page && query.page > 1) searchParams.set('page', String(query.page));
    if (query.sort) searchParams.set('sort', query.sort);
    if (query.recency) searchParams.set('recency', query.recency);
    if (query.free_paid) searchParams.set('free_paid', query.free_paid);
    if (query.output) searchParams.set('output', query.output);
    else if (query.file_format) searchParams.set('file_format', query.file_format);
    const qs = searchParams.toString();
    return qs ? `${path}?${qs}` : path;
  }

  return getLibraryPathWithQuery({
    categoryName: params.category || null,
    tagName: params.tags || null,
    ...query,
  });
}

async function Library({ searchParams, pageConfig = null, clusterName = '' }) {
  
  const searchQuery = searchParams?.search || '';
  const category = searchParams?.category || '';
  const page = parseInt(searchParams?.page) || 1;
  const limit =  22;
  const tags = searchParams?.tags || ''; // raw cad_tag_name (e.g. "103-linear-bearing")
  const tagLabel = tags ? formatLibraryFacetLabel(tags) : '';
  const sort = searchParams?.sort || '';
  const recency = searchParams?.recency || '';
  const freePaid = searchParams?.free_paid || '';
  const outputType = inferLibraryOutput({
    output: searchParams?.output,
    file_format: pageConfig ? '' : searchParams?.file_format,
    two_dims: searchParams?.two_dims,
  });
  const outputApi = libraryOutputToApiFilters(outputType);
  const fileFormat = pageConfig?.apiQuery || pageConfig?.apiValue || (!outputType && (searchParams?.file_format || '')) || outputApi.file_format || '';
  const urlFileFormat = pageConfig?.apiValue || (!outputType && (searchParams?.file_format || '')) || '';
  const twoDimsParam = outputApi.two_dims || '';
  const clusterId = (searchParams?.cluster_id || '').trim();
  const clusterSlug = (searchParams?.cluster_slug || '').trim();
  const clusterLabel = String(clusterName || '').trim();

  // Read UUID from cookies (server-side)
  const cookieStore = cookies();
  const uuid = cookieStore.get('uuid')?.value || null;

  // Keep browse parts + build kits visible with filters or category selected
  const showDiscoverySections = true;

  // Build query parameters for get-category-design API (see docs/BACKEND_LIBRARY_API_SPEC.md)
  const apiParams = buildLibraryDesignsParams({
    category,
    tags,
    search: searchQuery,
    // Default sort should match UI: "Newest First"
    sort: sort || 'newest',
    recency: recency,
    free_paid: freePaid,
    file_format: fileFormat,
    two_dims: twoDimsParam,
    cluster_id: clusterId,
    page,
    limit,
    uuid,
  });
  const queryString = new URLSearchParams(apiParams).toString();

  const designsRequest = axios
    .get(`${BASE_URL}/v1/cad/get-category-design?${queryString}`, { cache: 'no-store' })
    .catch((err) => {
      const status = err.response?.status;
      const message = err.response?.data?.meta?.message;
      if (status === 404 || message === 'Page not found') {
        notFound();
      }
      throw err;
    });

  const [response, categoriesRes, tagsFirstPage, rankedBrowseTags, buildKitClusters] =
    await Promise.all([
      designsRequest,
      axios.get(`${BASE_URL}/v1/cad/get-categories`, { cache: 'no-store' }),
      fetchLibraryFiltersTagsPage(0, TAGS_PAGE_SIZE, null, category || null),
      showDiscoverySections ? fetchCadTagsByRank(100) : Promise.resolve([]),
      showDiscoverySections ? fetchLibraryClusters({ limit: 50 }) : Promise.resolve([]),
    ]);

  const allCategories = categoriesRes.data?.data || [];
  const data = response.data;

  if (data?.meta?.success === false && data?.meta?.message === 'Page not found') {
    notFound();
  }

  const designs = data?.data?.designDetails || [];
  const pagination = data?.data?.pagination || {};

  // Soft-404 guard: a category / format / tag / cluster page the backend confirms is
  // empty would otherwise return 200 with no content. Only path-level pages; user
  // search and sort filters are already noindex, and the hub is never 404'd.
  const isPathListing = Boolean(category || tags || pageConfig?.apiValue || clusterId);
  const hasUserFilters = Boolean(searchQuery || recency || freePaid || outputType);
  if (
    isPathListing &&
    !hasUserFilters &&
    data?.meta?.success === true &&
    Number(pagination?.totalItems) === 0 &&
    designs.length === 0
  ) {
    notFound();
  }
  const totalPages = Math.max(1, Number(pagination?.totalPages) || 1);
  // URL page (searchParams) may exceed range; API may clamp — still 404 per SEO policy.
  if (page > totalPages) {
    notFound();
  }
  const dataPage = pagination?.currentPage ?? page;
  const initialTags = Array.isArray(tagsFirstPage?.data) ? tagsFirstPage.data : [];
  const initialTagsHasMore = tagsFirstPage?.hasMore === true;
  const hasFilters = hasLibraryNarrowingFilters({
    category,
    tags,
    search: searchQuery,
    recency,
    free_paid: freePaid,
    file_format: urlFileFormat,
    output: outputType,
    two_dims: twoDimsParam,
    cluster_id: clusterId,
  });

  const paginationWindow = getLibraryPaginationWindow({
    currentPage: dataPage,
    totalPages,
    hasNextPage: pagination?.hasNextPage,
    hasPrevPage: pagination?.hasPrevPage,
    showCompactTotals: hasFilters,
  });
  const resultsCountLabel = formatLibraryResultsCount(pagination, designs?.length ?? 0);

  const activeCategory =
    allCategories.find(
      (cat) =>
        cat?.industry_category_name === category ||
        cat?.industry_category_label === category
    ) || null;
  const categoryLabel = formatLibraryFacetLabel(
    activeCategory?.industry_category_label || category
  );

  // const showHubExperience =
  //   !pageConfig && !categoryLabel && !tagLabel && !searchQuery && !fileFormat;

  const showHubExperience = false;
  // const partsCountLabel = pagination?.totalItems
  //   ? `${Number(pagination.totalItems).toLocaleString()}+ parts`
  //   : '10,000+ parts';

  const heroTitle = pageConfig?.h1
    ? pageConfig.h1
    : clusterLabel
      ? clusterLabel
      : categoryLabel && tagLabel
        ? `${tagLabel} CAD Models in ${categoryLabel}`
        : categoryLabel
          ? `${categoryLabel} CAD Models`
          : tagLabel
            ? `${tagLabel} CAD Models`
            : showHubExperience
              ? LIBRARY_HUB_H1
              : searchQuery
                ? `Search results for "${searchQuery}"`
                : LIBRARY_DEFAULT_H1;

  const heroDescription = pageConfig?.intro
    ? pageConfig.intro
    : categoryLabel && tagLabel
      ? categoryTagHeroDescription(tagLabel, categoryLabel)
      : categoryLabel
        ? categoryHeroDescription(categoryLabel)
        : tagLabel
          ? tagHeroDescription(tagLabel)
          : showHubExperience
            ? LIBRARY_HUB_INTRO
            : LIBRARY_DEFAULT_INTRO;

  const breadcrumbSchemaLinks = [{ label: 'Library', href: '/library' }];
  if (clusterLabel) {
    breadcrumbSchemaLinks.push({
      label: 'Build kits',
      href: getLibraryClustersPath('3d'),
    });
    breadcrumbSchemaLinks.push({ label: clusterLabel });
  } else if (categoryLabel) {
    if (tagLabel) {
      breadcrumbSchemaLinks.push({
        label: categoryLabel,
        href: getLibraryPath({ categoryName: category }),
      });
      breadcrumbSchemaLinks.push({ label: tagLabel });
    } else {
      breadcrumbSchemaLinks.push({ label: categoryLabel });
    }
  } else if (tagLabel) {
    breadcrumbSchemaLinks.push({ label: tagLabel });
  }

  // ItemList/CollectionPage URL must be absolute and match this page's listing
  // (path + ?page=N), so it lines up with the designs rendered below.
  const itemListPath = buildLibraryHref({
    category,
    tags,
    page: page > 1 ? page : undefined,
    cluster_slug: clusterSlug,
    file_format: pageConfig?.apiValue || undefined,
  });
  const collectionUrl = `${SITE_LIST_ORIGIN}${itemListPath}`;

  return (
    <>
      <LibraryListingPageJsonLd
        collectionName={LIBRARY_DEFAULT_H1}
        collectionUrl={collectionUrl}
        collectionDescription={LIBRARY_DEFAULT_DESCRIPTION}
        designs={designs}
        pagination={pagination}
        page={page}
        limit={limit}
        listTitle={LIBRARY_DEFAULT_H1}
        listDescription={LIBRARY_DEFAULT_DESCRIPTION}
      />
      <ServerBreadCrumbs links={breadcrumbSchemaLinks} />

      <div className={styles["library-page"]}>
        {/* Dark purple header: breadcrumb, title, description only */}
        <header className={styles["library-hero"]}>
          <nav className={styles["library-hero-breadcrumb"]} aria-label="Breadcrumb">
            <Link href="/" className={styles["library-hero-breadcrumb-link"]}>Home</Link>
            <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
            {clusterLabel ? (
              <>
                <Link href="/library" className={styles["library-hero-breadcrumb-link"]}>Library</Link>
                <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
                <Link href={getLibraryClustersPath('3d')} className={styles["library-hero-breadcrumb-link"]}>
                  Build kits
                </Link>
                <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
                <span className={styles["library-hero-breadcrumb-current"]}>{clusterLabel}</span>
              </>
            ) : categoryLabel || tagLabel ? (
              <>
                <Link href="/library" className={styles["library-hero-breadcrumb-link"]}>Library</Link>
                {categoryLabel ? (
                  <>
                    <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
                    {tagLabel ? (
                      <>
                        <Link
                          href={getLibraryPath({ categoryName: category })}
                          className={styles["library-hero-breadcrumb-link"]}
                        >
                          {categoryLabel}
                        </Link>
                        <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
                        <span className={styles["library-hero-breadcrumb-current"]}>{tagLabel}</span>
                      </>
                    ) : (
                      <span className={styles["library-hero-breadcrumb-current"]}>{categoryLabel}</span>
                    )}
                  </>
                ) : (
                  <>
                    <span className={styles["library-hero-breadcrumb-sep"]}>/</span>
                    <span className={styles["library-hero-breadcrumb-current"]}>{tagLabel}</span>
                  </>
                )}
              </>
            ) : (
              <span className={styles["library-hero-breadcrumb-current"]}>Library</span>
            )}
          </nav>
          {/* {showHubExperience ? (
            <div className={styles['library-hero-badge']} aria-label="Library quality">
              ✓ Quality-checked • {partsCountLabel}
            </div>
          ) : null} */}
          <h1 className={styles["library-hero-title"]}>{heroTitle}</h1>
          <p className={styles["library-hero-description"]}>
            {heroDescription}
          </p>
          <div className={styles['library-hero-search']}>
            <LibraryHeroSearch
              initialSearchQuery={searchQuery}
              placeholder={LIBRARY_HUB_SEARCH_PLACEHOLDER}
              libraryMode="3d"
              browseCards={LIBRARY_3D_HUB_CARDS}
            />
          </div>
        </header>

        {/* {showHubExperience ? <LibraryHubCards cards={LIBRARY_3D_HUB_CARDS} /> : null} */}

        <div className={styles["library-below-hero"]}>
        <LibraryCategoryScroller
          categories={allCategories}
          activeCategory={category}
          libraryMode="3d"
        />

        {showDiscoverySections ? (
          <LibraryDiscoverySections
            browsePartsTags={rankedBrowseTags}
            buildKitClusters={buildKitClusters}
            activeTag={tags}
            activeClusterId={clusterId}
            categoryName={category || null}
            filterState={{
              category,
              tags,
              search: searchQuery,
              sort,
              recency,
              free_paid: freePaid,
              file_format: urlFileFormat,
              output: outputType,
              two_dims: twoDimsParam,
            }}
          />
        ) : null}

        <LibraryLayoutWithFilters
          filterProps={{
            initialTags,
            initialHasMore: initialTagsHasMore,
            initialSearchQuery: searchQuery,
            category,
            tags,
            allCategories,
            initialSort: searchParams?.sort,
            initialRecency: searchParams?.recency,
            initialFreePaid: searchParams?.free_paid,
            initialFileFormat: urlFileFormat,
            initialOutput: outputType,
            initialTwoDims: twoDimsParam,
            initialClusterId: clusterId,
            initialClusterSlug: clusterSlug,
            hasActiveFilters: Object.keys(searchParams || {}).length > 0,
          }}
          toolbarLeft={
            <div className={styles['library-content-head-left']}>
              <span className={styles['library-resources-count']}>
                {resultsCountLabel} models
              </span>
              <Link
                href="/library/2d-technical-drawings"
                prefetch
                className={styles['library-toolbar-2d-library-cta']}
              >
                <span className={styles['library-toolbar-2d-library-cta-icon']} aria-hidden>
                  📐
                </span>
                2D drawings
              </Link>
            </div>
          }
          toolbarSort={
            <SortBySelect initialSort={searchParams?.sort} className={styles['library-content-sort-select']} />
          }
        >
            <div className={styles["library-designs"]}>
              <div className={styles["library-designs-items"]}>
          {designs.map((design, index) => (
            <React.Fragment key={`design-${design._id}`}>
              {index === 0 && (
                <div
                  className={`${styles['library-designs-items-container']} ${styles.libraryAdSlot}`}
                >
                  <LeftRightBanner adSlot="2408570633" />
                </div>
              )}

              {index === 6 && (
                <div
                  className={`${styles['library-designs-items-container']} ${styles.libraryAdSlot}`}
                >
                  <LeftRightBanner adSlot="4799748492" />
                </div>
              )}

              {/* After first grid row: ad (index 0) + 2 cards → nudge before card at index 2 */}
              {index === 2 && designs.length > 2 && <LibraryConversionNudge />}

              {index === 4 && (
                <div
                  className={`${styles['library-designs-items-container']} ${styles.libraryHireCtaSlot}`}
                >
                  <LibraryHireCtaCard />
                </div>
              )}

              <LibraryProductCard design={design} />
            </React.Fragment>
          ))}
          {designs.length > 0 && designs.length < 5 && (
            <div
              className={`${styles['library-designs-items-container']} ${styles.libraryHireCtaSlot}`}
            >
              <LibraryHireCtaCard />
            </div>
          )}
        </div>

        <div className={styles["library-pagination"]}>
          {paginationWindow.hasPrev && (
            <Link
              href={buildLibraryHref({
                category,
                search: searchQuery,
                page: dataPage - 1,
                tags,
                sort,
                recency,
                free_paid: freePaid,
                file_format: urlFileFormat,
                output: outputType,
                cluster_slug: clusterSlug,
              })}
              className={styles['pagination-button']}
            >
              <KeyboardBackspaceIcon /> prev
            </Link>
          )}

          {paginationWindow.showLeadingEllipsis && (
            <span className={styles.dots}>...</span>
          )}

          {paginationWindow.pages.map((p) => (
            <Link
              key={p}
              href={buildLibraryHref({
                category,
                search: searchQuery,
                page: p,
                tags,
                sort,
                recency,
                free_paid: freePaid,
                file_format: urlFileFormat,
                output: outputType,
                cluster_slug: clusterSlug,
              })}
              className={`${styles['pagination-button']} ${dataPage === p ? styles.active : ''}`}
            >
              {p}
            </Link>
          ))}

          {paginationWindow.showTrailingEllipsis && (
            <span className={styles.dots}>...</span>
          )}

          {paginationWindow.hasNext && (
            <Link
              href={buildLibraryHref({
                category,
                search: searchQuery,
                page: dataPage + 1,
                tags,
                sort,
                recency,
                free_paid: freePaid,
                file_format: urlFileFormat,
                output: outputType,
                cluster_slug: clusterSlug,
              })}
              className={styles['pagination-button']}
            >
              next <KeyboardBackspaceIcon style={{ transform: "rotate(180deg)" }} />
            </Link>
          )}
        </div>
            </div>
        </LibraryLayoutWithFilters>
        </div>
      </div>
    
      <Footer />
    </>
  );
}

export default Library;
