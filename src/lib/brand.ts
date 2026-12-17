// Brand image URLs (files in public/brand). Bump BRAND_VERSION whenever a file changes: browsers
// (Chrome on iPhone especially) and link-preview apps keep old copies of a URL, so a new version
// number makes them fetch the new file.
const BRAND_VERSION = 4;

/** Dan's corporate logo: the waving, winking hand above "WutUp?" with the offset teal shadow (1853.66 × 1351.61). */
export const LOGO_URL = `/brand/logo.svg?v=${BRAND_VERSION}`;
/** Header lockup: the hand beside "WutUp?", built from logo.svg's own paths (672.22 × 170). */
/** The corporate "WutUp?" lettering alone (2119.96 × 713.93). Not used at the moment. */
export const WORDMARK_URL = `/brand/wordmark.svg?v=${BRAND_VERSION}`;
/** The corporate logo small, on a white oval (261.24 × 184.12): hangs from the header over the page. */
export const LOGO_HEADER_URL = `/brand/logo-header.svg?v=${BRAND_VERSION}`;
export const LOGO_WIDE_URL = `/brand/logo-horizontal.svg?v=${BRAND_VERSION}`;
/** The hand on a white square (app icons, search results). */
export const ICON_URL = `/brand/icon.svg?v=${BRAND_VERSION}`;
/** The hand alone, transparent background (favicon). */
export const HAND_URL = `/brand/hand.svg?v=${BRAND_VERSION}`;

/** The logo colour. Small white text on it fails contrast; buttons use teal-700 (see tailwind.config.ts). */
export const BRAND_TEAL = "#0087ac";
