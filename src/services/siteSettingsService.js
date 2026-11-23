


// import config from "@/config/site";
// import { auth } from "@/config/firebase";
// import { getAuthorizedSession } from "@/lib/sessionAuth";

// const buildAuthHeaders = async (includeJson = true) => {
//   const firebaseToken = await auth.currentUser?.getIdToken();
//   const authorizedSessionToken = getAuthorizedSession()?.token;
//   const token = firebaseToken || authorizedSessionToken;

//   return {
//     ...(includeJson ? { "Content-Type": "application/json" } : {}),
//     ...(token ? { Authorization: `Bearer ${token}` } : {}),
//   };
// };

// const normalizeMediaRef = (media = {}) => ({
//   url: String(media?.url || "").trim(),
//   publicId: String(media?.publicId || "").trim(),
// });

// const normalizeSlides = (slides) =>
//   (Array.isArray(slides) ? slides : [])
//     .map((slide, index) => ({
//       url: String(slide?.url || "").trim(),
//       publicId: String(slide?.publicId || "").trim(),
//       order: Number.isFinite(slide?.order) ? Number(slide.order) : index,
//     }))
//     .filter((slide) => slide.url)
//     .sort((a, b) => a.order - b.order);

// // NEW: offer banner slides carry a per-slide duration.
// const normalizeOfferSlides = (slides) =>
//   (Array.isArray(slides) ? slides : [])
//     .map((slide, index) => ({
//       url: String(slide?.url || "").trim(),
//       publicId: String(slide?.publicId || "").trim(),
//       order: Number.isFinite(slide?.order) ? Number(slide.order) : index,
//       durationMs:
//         Number.isFinite(slide?.durationMs) && slide.durationMs > 0
//           ? Number(slide.durationMs)
//           : 5000,
//     }))
//     .filter((slide) => slide.url)
//     .sort((a, b) => a.order - b.order);

// // const normalizeSettings = (settings = {}) => ({
// //   branding: {
// //     siteName: String(settings?.branding?.siteName || "").trim(),
// //     tagline: String(settings?.branding?.tagline || "").trim(),
// //     logo: normalizeMediaRef(settings?.branding?.logo),
// //     favicon: normalizeMediaRef(settings?.branding?.favicon),
// //   },
// //   homeSlides: normalizeSlides(settings?.homeSlides),
// //   contact: {
// //     footerWhatsAppNumber: String(
// //       settings?.contact?.footerWhatsAppNumber || "",
// //     ).trim(),
// //     footerWhatsAppDisplay: String(
// //       settings?.contact?.footerWhatsAppDisplay || "",
// //     ).trim(),
// //     floatingWhatsAppNumber: String(
// //       settings?.contact?.floatingWhatsAppNumber || "",
// //     ).trim(),
// //     floatingWhatsAppDisplay: String(
// //       settings?.contact?.floatingWhatsAppDisplay || "",
// //     ).trim(),
// //   },
// //   // NEW: offer banner block
// // offerBanner: {
// //   enabled: settings?.offerBanner?.enabled !== false,
// //   countdownEnabled: settings?.offerBanner?.countdownEnabled !== false,
// //   countdownTargetDate: settings?.offerBanner?.countdownTargetDate || null,
// //   // Only send slides when explicitly provided — otherwise the server
// //   // would overwrite existing slides with an empty array.
// //   ...(Array.isArray(settings?.offerBanner?.slides)
// //     ? { slides: normalizeOfferSlides(settings.offerBanner.slides) }
// //     : {}),
// // },
// // });

// const normalizeSettings = (settings = {}) => ({
//   branding: {
//     siteName: String(settings?.branding?.siteName || "").trim(),
//     tagline: String(settings?.branding?.tagline || "").trim(),
//     logo: normalizeMediaRef(settings?.branding?.logo),
//     favicon: normalizeMediaRef(settings?.branding?.favicon),
//   },
//   homeSlides: normalizeSlides(settings?.homeSlides),
//   contact: {
//     footerWhatsAppNumber: String(
//       settings?.contact?.footerWhatsAppNumber || "",
//     ).trim(),
//     footerWhatsAppDisplay: String(
//       settings?.contact?.footerWhatsAppDisplay || "",
//     ).trim(),
//     floatingWhatsAppNumber: String(
//       settings?.contact?.floatingWhatsAppNumber || "",
//     ).trim(),
//     floatingWhatsAppDisplay: String(
//       settings?.contact?.floatingWhatsAppDisplay || "",
//     ).trim(),
//   },
//   // Only include offerBanner when the caller actually provided it, otherwise
//   // saving Branding/Contact would reset the countdown date and toggles.
//   ...(settings?.offerBanner
//     ? {
//         offerBanner: {
//           enabled: settings.offerBanner.enabled !== false,
//           countdownEnabled: settings.offerBanner.countdownEnabled !== false,
//           countdownTargetDate: settings.offerBanner.countdownTargetDate || null,
//           // Only send slides when explicitly provided, otherwise the server
//           // would overwrite existing slides with an empty array.
//           ...(Array.isArray(settings.offerBanner.slides)
//             ? { slides: normalizeOfferSlides(settings.offerBanner.slides) }
//             : {}),
//         },
//       }
//     : {}),
// });
// const fallbackSettings = () => ({
//   branding: {
//     siteName: config.site.name,
//     tagline: config.site.tagline,
//     logo: { url: "", publicId: "" },
//     favicon: { url: "", publicId: "" },
//   },
//   homeSlides: [],
//   contact: {
//     footerWhatsAppNumber: config.contact.footerWhatsAppNumber,
//     footerWhatsAppDisplay: config.contact.footerWhatsAppDisplay,
//     floatingWhatsAppNumber: config.contact.floatingWhatsAppNumber,
//     floatingWhatsAppDisplay: config.contact.floatingWhatsAppDisplay,
//   },
//   // NEW
//   offerBanner: {
//     enabled: true,
//     countdownEnabled: true,
//     countdownTargetDate: null,
//     slides: [],
//   },
// });

// export const getSiteSettings = async () => {
//   try {
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings`,
//       {
//         cache: "no-store",
//       },
//     );

//     if (!response.ok) {
//       throw new Error(`Site settings request failed: ${response.status}`);
//     }

//     const payload = await response.json();
//     return normalizeSettings(payload?.settings || fallbackSettings());
//   } catch (error) {
//     console.error("Error loading site settings:", error);
//     return fallbackSettings();
//   }
// };

// export const updateSiteSettings = async (settings) => {
//   try {
//     const headers = await buildAuthHeaders();
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings`,
//       {
//         method: "PUT",
//         headers,
//         body: JSON.stringify(normalizeSettings(settings)),
//       },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to update site settings");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings || settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Upload a logo or favicon file. `assetType` is "logo" or "favicon".
// export const uploadBrandingAsset = async (assetType, file) => {
//   try {
//     if (!file) {
//       throw new Error("Please choose an image file");
//     }

//     const headers = await buildAuthHeaders(false);
//     const formData = new FormData();
//     formData.append("file", file);

//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/${assetType}`,
//       {
//         method: "POST",
//         headers,
//         body: formData,
//       },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || `Failed to upload ${assetType}`);
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Add a new home-slider image.
// export const addHomeSlide = async (file) => {
//   try {
//     if (!file) {
//       throw new Error("Please choose an image file");
//     }

//     const headers = await buildAuthHeaders(false);
//     const formData = new FormData();
//     formData.append("file", file);

//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/slides`,
//       { method: "POST", headers, body: formData },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to add slide");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Remove a home-slider image by its publicId.
// export const deleteHomeSlide = async (publicId) => {
//   try {
//     const headers = await buildAuthHeaders();
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/slides`,
//       { method: "DELETE", headers, body: JSON.stringify({ publicId }) },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to remove slide");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Reorder home-slider images by an ordered list of publicIds.
// export const reorderHomeSlides = async (publicIds) => {
//   try {
//     const headers = await buildAuthHeaders();
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/slides/order`,
//       { method: "PUT", headers, body: JSON.stringify({ publicIds }) },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to reorder slides");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// /* ------------------------- Offer Banner (NEW) ------------------------- */

// // Add a new offer-banner slide with its own display duration (ms).
// export const addOfferBannerSlide = async (file, durationMs = 5000) => {
//   try {
//     if (!file) {
//       throw new Error("Please choose an image file");
//     }

//     const headers = await buildAuthHeaders(false);
//     const formData = new FormData();
//     formData.append("file", file);
//     formData.append("durationMs", String(durationMs));

//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/offer-banner/slides`,
//       { method: "POST", headers, body: formData },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to add offer banner slide");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Remove an offer-banner slide by its publicId.
// export const deleteOfferBannerSlide = async (publicId) => {
//   try {
//     const headers = await buildAuthHeaders();
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/offer-banner/slides`,
//       { method: "DELETE", headers, body: JSON.stringify({ publicId }) },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to remove offer banner slide");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };

// // Reorder offer-banner slides and persist their per-slide durations.
// // `durations` is an object: { [publicId]: durationMs }.
// export const reorderOfferBannerSlides = async (publicIds, durations = {}) => {
//   try {
//     const headers = await buildAuthHeaders();
//     const response = await fetch(
//       `${config.email.backendUrl}/api/site-settings/offer-banner/slides/order`,
//       {
//         method: "PUT",
//         headers,
//         body: JSON.stringify({ publicIds, durations }),
//       },
//     );

//     const data = await response.json();
//     if (!response.ok) {
//       throw new Error(data?.message || "Failed to reorder offer banner slides");
//     }

//     return {
//       success: true,
//       settings: normalizeSettings(data?.settings),
//       message: data?.message,
//     };
//   } catch (error) {
//     return { success: false, message: error.message };
//   }
// };



import config from "@/config/site";
import { auth } from "@/config/firebase";
import { getAuthorizedSession } from "@/lib/sessionAuth";

const buildAuthHeaders = async (includeJson = true) => {
  const firebaseToken = await auth.currentUser?.getIdToken();
  const authorizedSessionToken = getAuthorizedSession()?.token;
  const token = firebaseToken || authorizedSessionToken;

  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const normalizeMediaRef = (media = {}) => ({
  url: String(media?.url || "").trim(),
  publicId: String(media?.publicId || "").trim(),
});

const parseDateOrNull = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const normalizeSlides = (slides) =>
  (Array.isArray(slides) ? slides : [])
    .map((slide, index) => ({
      url: String(slide?.url || "").trim(),
      publicId: String(slide?.publicId || "").trim(),
      order: Number.isFinite(slide?.order) ? Number(slide.order) : index,
    }))
    .filter((slide) => slide.url)
    .sort((a, b) => a.order - b.order)
    .map((slide, index) => ({ ...slide, order: index }));

// Offer banner slides carry per-slide duration AND per-slide countdown config.
const normalizeOfferSlides = (slides) =>
  (Array.isArray(slides) ? slides : [])
    .map((slide, index) => ({
      url: String(slide?.url || "").trim(),
      publicId: String(slide?.publicId || "").trim(),
      order: Number.isFinite(slide?.order) ? Number(slide.order) : index,
      durationMs:
        Number.isFinite(slide?.durationMs) && slide.durationMs > 0
          ? Number(slide.durationMs)
          : 5000,
      countdownEnabled:
        typeof slide?.countdownEnabled === "boolean"
          ? slide.countdownEnabled
          : true,
      countdownTargetDate: parseDateOrNull(slide?.countdownTargetDate),
    }))
    .filter((slide) => slide.url)
    .sort((a, b) => a.order - b.order)
    .map((slide, index) => ({ ...slide, order: index }));

const normalizeSettings = (settings = {}) => ({
  branding: {
    siteName: String(settings?.branding?.siteName || "").trim(),
    tagline: String(settings?.branding?.tagline || "").trim(),
    logo: normalizeMediaRef(settings?.branding?.logo),
    favicon: normalizeMediaRef(settings?.branding?.favicon),
  },
  homeSlides: normalizeSlides(settings?.homeSlides),
  contact: {
    footerWhatsAppNumber: String(
      settings?.contact?.footerWhatsAppNumber || "",
    ).trim(),
    footerWhatsAppDisplay: String(
      settings?.contact?.footerWhatsAppDisplay || "",
    ).trim(),
    floatingWhatsAppNumber: String(
      settings?.contact?.floatingWhatsAppNumber || "",
    ).trim(),
    floatingWhatsAppDisplay: String(
      settings?.contact?.floatingWhatsAppDisplay || "",
    ).trim(),
  },
  // Only include offerBanner when the caller actually provided it, otherwise
  // saving Branding/Contact would reset the countdown date and toggles.
  ...(settings?.offerBanner
    ? {
        offerBanner: {
          enabled: settings.offerBanner.enabled !== false,
          countdownEnabled: settings.offerBanner.countdownEnabled !== false,
          countdownTargetDate: parseDateOrNull(
            settings.offerBanner.countdownTargetDate,
          ),
          // Only send slides when explicitly provided, otherwise the server
          // would overwrite existing slides with an empty array.
          ...(Array.isArray(settings.offerBanner.slides)
            ? { slides: normalizeOfferSlides(settings.offerBanner.slides) }
            : {}),
        },
      }
    : {}),
});

const fallbackSettings = () => ({
  branding: {
    siteName: config.site.name,
    tagline: config.site.tagline,
    logo: { url: "", publicId: "" },
    favicon: { url: "", publicId: "" },
  },
  homeSlides: [],
  contact: {
    footerWhatsAppNumber: config.contact.footerWhatsAppNumber,
    footerWhatsAppDisplay: config.contact.footerWhatsAppDisplay,
    floatingWhatsAppNumber: config.contact.floatingWhatsAppNumber,
    floatingWhatsAppDisplay: config.contact.floatingWhatsAppDisplay,
  },
  offerBanner: {
    enabled: true,
    countdownEnabled: true,
    countdownTargetDate: null,
    slides: [],
  },
});

export const getSiteSettings = async () => {
  try {
    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings`,
      {
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`Site settings request failed: ${response.status}`);
    }

    const payload = await response.json();
    return normalizeSettings(payload?.settings || fallbackSettings());
  } catch (error) {
    console.error("Error loading site settings:", error);
    return fallbackSettings();
  }
};

export const updateSiteSettings = async (settings) => {
  try {
    const headers = await buildAuthHeaders();
    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify(normalizeSettings(settings)),
      },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to update site settings");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings || settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Upload a logo or favicon file. `assetType` is "logo" or "favicon".
export const uploadBrandingAsset = async (assetType, file) => {
  try {
    if (!file) {
      throw new Error("Please choose an image file");
    }

    const headers = await buildAuthHeaders(false);
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/${assetType}`,
      {
        method: "POST",
        headers,
        body: formData,
      },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || `Failed to upload ${assetType}`);
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Add a new home-slider image.
export const addHomeSlide = async (file) => {
  try {
    if (!file) {
      throw new Error("Please choose an image file");
    }

    const headers = await buildAuthHeaders(false);
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/slides`,
      { method: "POST", headers, body: formData },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to add slide");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Remove a home-slider image by its publicId.
export const deleteHomeSlide = async (publicId) => {
  try {
    const headers = await buildAuthHeaders();
    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/slides`,
      { method: "DELETE", headers, body: JSON.stringify({ publicId }) },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to remove slide");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Reorder home-slider images by an ordered list of publicIds.
export const reorderHomeSlides = async (publicIds) => {
  try {
    const headers = await buildAuthHeaders();
    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/slides/order`,
      { method: "PUT", headers, body: JSON.stringify({ publicIds }) },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to reorder slides");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/* ------------------------- Offer Banner ------------------------- */

// Add a new offer-banner slide with its own display duration (ms)
// and optional per-slide countdown configuration.
//
// `options` may include:
//   durationMs          - number (default 5000)
//   countdownEnabled    - boolean (default true)
//   countdownTargetDate - Date | string | null
export const addOfferBannerSlide = async (file, options = {}) => {
  try {
    if (!file) {
      throw new Error("Please choose an image file");
    }

    const {
      durationMs = 5000,
      countdownEnabled = true,
      countdownTargetDate = null,
    } = typeof options === "number"
      ? { durationMs: options } // backward compat: (file, durationMs)
      : options;

    const headers = await buildAuthHeaders(false);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("durationMs", String(durationMs));
    formData.append("countdownEnabled", String(Boolean(countdownEnabled)));

    const parsedTarget = parseDateOrNull(countdownTargetDate);
    if (parsedTarget) {
      formData.append("countdownTargetDate", parsedTarget);
    }

    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/offer-banner/slides`,
      { method: "POST", headers, body: formData },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to add offer banner slide");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Remove an offer-banner slide by its publicId.
export const deleteOfferBannerSlide = async (publicId) => {
  try {
    const headers = await buildAuthHeaders();
    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/offer-banner/slides`,
      { method: "DELETE", headers, body: JSON.stringify({ publicId }) },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to remove offer banner slide");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Reorder offer-banner slides and persist their per-slide durations
// AND per-slide countdown config.
//
// `durations` is an object: { [publicId]: durationMs }.
// `countdowns` is an object: { [publicId]: { enabled, targetDate } }.
//
// Backward compat: signature also accepts `reorderOfferBannerSlides(publicIds, durations)`.
export const reorderOfferBannerSlides = async (
  publicIds,
  durations = {},
  countdowns = {},
) => {
  try {
    const headers = await buildAuthHeaders();

    // Normalize countdown map so we only send valid entries.
    const normalizedCountdowns = {};
    if (countdowns && typeof countdowns === "object") {
      for (const [id, cd] of Object.entries(countdowns)) {
        if (!id || !cd || typeof cd !== "object") continue;
        const entry = {};
        if (typeof cd.enabled === "boolean") entry.enabled = cd.enabled;
        if (cd.targetDate !== undefined) {
          entry.targetDate = parseDateOrNull(cd.targetDate);
        }
        if (Object.keys(entry).length > 0) {
          normalizedCountdowns[id] = entry;
        }
      }
    }

    const response = await fetch(
      `${config.email.backendUrl}/api/site-settings/offer-banner/slides/order`,
      {
        method: "PUT",
        headers,
        body: JSON.stringify({
          publicIds,
          durations,
          countdowns: normalizedCountdowns,
        }),
      },
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message || "Failed to reorder offer banner slides");
    }

    return {
      success: true,
      settings: normalizeSettings(data?.settings),
      message: data?.message,
    };
  } catch (error) {
    return { success: false, message: error.message };
  }
};