import { ASSET_PREFIX_URL } from "@/config";
import { normalizeLibraryUnitsAndAcronyms } from "./libraryLabels";

const SITE_ORIGIN = "https://marathon-os.com";
const DEFAULT_OG_IMAGE = `${ASSET_PREFIX_URL}logo-1.png`;

export function buildSocialMetadata({
  title,
  description,
  canonicalPath,
  pageUrl,
  ogTitle,
  ogDescription,
  image,
}) {
  const url = pageUrl || `${SITE_ORIGIN}${canonicalPath}`;
  const imageUrl = image || DEFAULT_OG_IMAGE;
  const socialTitle = ogTitle || title;
  const socialDescription = ogDescription || description;

  return {
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url,
      siteName: "Marathon OS",
      type: "website",
      images: [{
        url: imageUrl,
        width: 1200,
        height: 630,
        type: imageUrl.endsWith(".webp") ? "image/webp" : "image/png",
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: socialDescription,
      images: [imageUrl],
    },
  };
}

export function buildPageMetadata({
  title,
  description,
  canonicalPath,
  pageUrl,
  ogTitle,
  ogDescription,
  image,
  metadataBase = SITE_ORIGIN,
  extra = {},
}) {
  return {
    title,
    description,
    metadataBase: new URL(metadataBase),
    alternates: { canonical: canonicalPath },
    ...buildSocialMetadata({
      title,
      description,
      canonicalPath,
      pageUrl,
      ogTitle,
      ogDescription,
      image,
    }),
    ...extra,
  };
}

import {
  LIBRARY_DETAIL_TITLE_MAX,
  buildLibraryDetailMetaDescription,
  buildLibraryDetailTitle,
  capLibraryProductTitleName,
  cleanLibraryProductName,
  formatLibraryFileType,
  isPhoneAccessoryProduct,
  libraryProductTitleName,
} from "./libraryProductDetail";

/**
 * Sample routes (ObjectId ending in 0): `{Name} | Marathon OS` at 60 characters or fewer.
 * Other routes keep `{Clean Name} {FORMAT} CAD Model Download | Marathon OS`.
 * Set LIBRARY_SHORT_TITLE_ROLLOUT=all after the sample shows no CTR loss.
 */
export function buildLibraryDetailMetadata(productName, fileType, options = {}) {
  const name = cleanLibraryProductName(productName);
  const isPhoneAccessory =
    options.isPhoneAccessory ??
    isPhoneAccessoryProduct({
      pageTitle: productName,
      categoryLabels: options.categoryLabels,
      tagLabels: options.tagLabels,
    });

  const title = buildLibraryDetailTitle(productName, fileType, {
    route: options.route,
  });
  const description =
    buildLibraryDetailDescriptionFromCopy(options.pageDescription, fileType) ||
    buildLibraryDetailMetaDescription(productName, fileType, {
      isPhoneAccessory,
    });

  return { title, description, name, isPhoneAccessory };
}

const META_DESCRIPTION_MAX = 160;

/**
 * Meta description from the design's own backend copy (page_description), so each
 * product page gets a unique snippet instead of one template shared by ~28k pages.
 * Returns "" when there is no usable copy (caller falls back to the template).
 */
export function buildLibraryDetailDescriptionFromCopy(pageDescription, fileType) {
  let base = String(pageDescription || "").replace(/\s+/g, " ").trim();
  if (base.length < 50) return "";
  if (!/[.!?]$/.test(base)) base = `${base}.`;

  const format = formatLibraryFileType(fileType);
  const withCta = `${base} Preview it in 3D and download the ${format} file.`;
  if (withCta.length <= META_DESCRIPTION_MAX) return withCta;
  if (base.length <= META_DESCRIPTION_MAX) return base;

  const cut = base.slice(0, META_DESCRIPTION_MAX - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > 100 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, "")}…`;
}

function humanizeViewName(name) {
  const raw = String(name || "").trim().toLowerCase();
  if (!raw) return null;
  if (/iso/.test(raw)) return "isometric";
  if (/front/.test(raw)) return "front";
  if (/top/.test(raw)) return "top";
  if (/bottom/.test(raw)) return "bottom";
  if (/rear|back/.test(raw)) return "rear";
  if (/right/.test(raw)) return "right";
  if (/left/.test(raw)) return "left";
  if (/side/.test(raw)) return "side";
  return raw.replace(/_/g, " ");
}

function formatViewTypeList(viewNames) {
  const types = [
    ...new Set(
      (viewNames || [])
        .map(humanizeViewName)
        .filter(Boolean)
    ),
  ];
  if (types.length === 0) return "orthographic views";
  if (types.length === 1) return `${types[0]} views`;
  if (types.length === 2) return `${types[0]} and ${types[1]} views`;
  const last = types[types.length - 1];
  return `${types.slice(0, -1).join(", ")} and ${last} views`;
}

function formatSectionDetailType(entries) {
  const list = Array.isArray(entries) ? entries : [];
  const sectionEntries = list.filter(
    (e) => /section/i.test(`${e?.label || ""} ${e?.view_name || ""}`)
  );
  const detailEntries = list.filter(
    (e) => /detail/i.test(`${e?.label || ""} ${e?.view_name || ""}`)
  );

  if (sectionEntries.length > 0 && detailEntries.length > 0) {
    const sectionLabel = String(sectionEntries[0]?.label || "section").trim();
    return `${sectionLabel.toLowerCase()} cuts and detail views`;
  }
  if (sectionEntries.length > 0) {
    if (sectionEntries.length === 1) {
      const label = String(sectionEntries[0]?.label || "section cuts").trim();
      return label.toLowerCase();
    }
    return "section cuts";
  }
  if (detailEntries.length > 0) return "detail views";
  return "section and detail views";
}

/** Build view/section copy for meta description from geometry_per_sheet.json entries. */
export function deriveTwoDDrawingMetaFromGeometry(geometryPerSheet) {
  const entries =
    geometryPerSheet && typeof geometryPerSheet === "object"
      ? Object.values(geometryPerSheet)
      : [];
  const viewNames = entries.map((e) => e?.view_name).filter(Boolean);

  return {
    viewType: formatViewTypeList(viewNames),
    sectionDetailType: formatSectionDetailType(entries),
  };
}

/** Short document title. The previous template ran to about 116 characters. */
const TWO_D_DRAWING_TITLE_SUFFIX = " 2D Drawing | Marathon OS";

export function buildTwoDDrawingMetadata(productName) {
  const raw = String(productName || "").trim();
  const cleaned = raw ? libraryProductTitleName(raw) : "Product";
  const name = normalizeLibraryUnitsAndAcronyms(cleaned);
  const maxName = LIBRARY_DETAIL_TITLE_MAX - TWO_D_DRAWING_TITLE_SUFFIX.length;
  const titleName = capLibraryProductTitleName(name, maxName) || "Product";
  const title = `${titleName}${TWO_D_DRAWING_TITLE_SUFFIX}`;
  const description = `Download 2D technical drawings for ${name}. Includes orthographic views, section cuts and downloadable PDF, SVG and DXF files generated from the 3D CAD model.`;
  return { title, description, name };
}
