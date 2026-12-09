/**
 * Single source of truth for public marketing counts.
 * Round floors down from live inventory; bump deliberately with asOf.
 * Sitemap product count (~25,319) backs the 25,000+ library floor.
 */
export const PUBLIC_STATS_AS_OF = 'Dec 2026';

export const LIBRARY_MODELS_COUNT = 25_000;
export const LIBRARY_MODELS_LABEL = '25,000+';
export const LIBRARY_MODELS_SHORT = '25k+';

export const FILES_CONVERTED_COUNT = 25_000;
export const FILES_CONVERTED_LABEL = '25,000+';
export const FILES_CONVERTED_SHORT = '25k+';

export function libraryModelsClaim(opts = {}) {
  const withDate = opts.withDate !== false;
  const noun = opts.noun || 'CAD models';
  const base = `${LIBRARY_MODELS_LABEL} ${noun}`;
  return withDate ? `${base} as of ${PUBLIC_STATS_AS_OF}` : base;
}

export function filesConvertedClaim(opts = {}) {
  const withDate = opts.withDate !== false;
  const base = `${FILES_CONVERTED_LABEL} files converted`;
  return withDate ? `${base} as of ${PUBLIC_STATS_AS_OF}` : base;
}
