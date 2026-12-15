// Brand image URLs. Bump BRAND_VERSION whenever the logo, icon or share image change:
// browsers (Chrome on iPhone especially) and link-preview apps keep old copies of a URL,
// so a new version number makes them fetch the new file.
const BRAND_VERSION = 1;

// Dan is adding the real files to public/brand. Until then these are placeholders (see components/Logo.tsx).
export const LOGO_URL = `/brand/logo.svg?v=${BRAND_VERSION}`;
export const ICON_URL = `/brand/icon.svg?v=${BRAND_VERSION}`;
