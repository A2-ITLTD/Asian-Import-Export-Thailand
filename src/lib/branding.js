import config, { resolveAssetUrl } from "@/config/site";

// The main logo and favicon are always served from the frontend's own static
// assets — `public/logo.png` and `app/favicon.ico` (the App Router favicon, served
// at /favicon.ico) — NOT from the dashboard/backend branding.
export const DEFAULT_LOGO_URL = "/logo.png";
export const DEFAULT_FAVICON_URL = "/favicon.ico";

// Resolve the effective branding values. Site name + tagline stay dashboard-driven;
// the logo and favicon are pinned to the local public/app assets.
export const resolveBranding = (siteSettings) => {
  const branding = siteSettings?.branding || {};

  return {
    siteName: String(branding.siteName || "").trim() || config.site.name,
    tagline: String(branding.tagline || "").trim() || config.site.tagline,
    logoUrl: DEFAULT_LOGO_URL,
    faviconUrl: DEFAULT_FAVICON_URL,
  };
};

// Default slider images, served from the backend (public/uploads/site).
export const DEFAULT_HOME_SLIDES = [
  { url: "/uploads/site/1.webp", publicId: "" },
  { url: "/uploads/site/2.webp", publicId: "" },
  { url: "/uploads/site/3.webp", publicId: "" },
  { url: "/uploads/site/4.webp", publicId: "" },
  { url: "/uploads/site/5.webp", publicId: "" },
];

// Resolve the home-page slider images. Falls back to the bundled defaults when
// the dashboard has no slides configured yet. All URLs are absolutized so that
// relative /uploads/... paths resolve against the configured backend URL.
export const resolveHomeSlides = (siteSettings) => {
  const configured = Array.isArray(siteSettings?.homeSlides)
    ? siteSettings.homeSlides.filter((slide) => slide?.url)
    : [];
  const slides = configured.length > 0 ? configured : DEFAULT_HOME_SLIDES;
  return slides.map((slide) => ({ ...slide, url: resolveAssetUrl(slide.url) }));
};

export default resolveBranding;
