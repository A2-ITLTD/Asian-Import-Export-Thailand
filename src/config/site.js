// Normalizes a URL-ish value (adds protocol if missing, trims trailing slashes).
const normalizeUrl = (value) => {
  const trimmed = String(value || "")
    .trim()
    .replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
};

// Single source of truth for the backend base URL.
// Driven entirely by env (NEXT_PUBLIC_BACKEND_URL, then NEXT_PUBLIC_SITE_URL);
// falls back to the current browser origin only. No hardcoded URLs.
export const getBackendUrl = () => {
  const envUrl = normalizeUrl(process.env.NEXT_PUBLIC_BACKEND_URL || "");
  if (envUrl) return envUrl;

  const siteUrl = normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL || "");
  if (siteUrl) return siteUrl;

  if (typeof window !== "undefined" && window.location?.origin) {
    return normalizeUrl(window.location.origin);
  }

  return "";
};

// Turn a backend-relative image path (`/uploads/...`) into an absolute URL by
// prepending the configured backend URL. Absolute URLs (http/https/data) and
// non-upload paths are returned unchanged. This keeps image URLs host-agnostic
// in the database — they resolve against whatever backend the frontend points at.
export const resolveAssetUrl = (value) => {
  const url = String(value || "").trim();
  if (!url) return value;
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/") || url.startsWith("uploads/")) {
    const base = getBackendUrl();
    const pathPart = url.startsWith("/") ? url : `/${url}`;
    return base ? `${base}${pathPart}` : pathPart;
  }
  return value;
};

// Recursively walk an API payload and absolutize every `/uploads/...` string so
// components can render image URLs directly without each knowing the backend URL.
// Handles strings at ANY depth — bare values, array elements (e.g. images: [url, ...]),
// and object properties alike.
export const absolutizeAssetUrls = (input) => {
  if (typeof input === "string") return resolveAssetUrl(input);
  if (Array.isArray(input)) return input.map(absolutizeAssetUrls);
  if (input && typeof input === "object") {
    const output = {};
    for (const key of Object.keys(input)) {
      output[key] = absolutizeAssetUrls(input[key]);
    }
    return output;
  }
  return input;
};

// Single source of truth for the public site (frontend) URL, used for SEO:
// canonical links, sitemap, robots, Open Graph, and JSON-LD structured data.
// Driven by env (NEXT_PUBLIC_SITE_URL); falls back to the production domain.
export const getSiteUrl = () => {
  const siteUrl = normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL || "");
  return siteUrl || "https://asianimportexport.com";
};

// Site-wide configuration
export const config = {
  // Contact Information
  contact: {
    footerWhatsAppNumber: "18083015788", // Format: country code + number (no spaces or special chars)
    footerWhatsAppDisplay: "+1 808-301-5788",
    floatingWhatsAppNumber: "18083015788",
    floatingWhatsAppDisplay: "+1 (808) 301-5788",
    phone: "+1 (437) 900-3996",
    email: "info@asianimportexport.com",
  },

  // Cart Settings
  cart: {
    minimumTyreQuantity: 50, // Minimum tyres required for truck category
    allowMixedCategories: false, // Whether to allow checkout with mixed categories
  },

  // Order Settings
  order: {
    currency: "USD",
    taxRate: 0, // Set to 0 if no tax, or percentage like 0.08 for 8%
    shippingCost: 0, // Set default shipping cost, or 0 for calculated
  },

  // Email Settings
  email: {
    backendUrl: getBackendUrl(),
  },

  // Site Information
  site: {
    name: "Asian Import Export Co LTD",
    tagline: "Global Trade Solutions",
    url: getSiteUrl(),
  },
};

export default config;
