"use client";

import { useEffect } from "react";
import { useData } from "@/context/DataContext";
import { resolveBranding } from "@/lib/branding";

// Applies dashboard-controlled branding (site name + favicon) to the live document.
// Because the site is a static export, the <title> and favicon baked at build time
// are overridden here at runtime from the latest site settings.
const DynamicBranding = () => {
  const { siteSettings } = useData();

  useEffect(() => {
    if (!siteSettings) return;

    const { siteName, tagline, faviconUrl } = resolveBranding(siteSettings);

    // Update the document title, preserving any page-specific prefix ("Page | Site").
    if (siteName) {
      const current = document.title || "";
      const separatorIndex = current.indexOf(" | ");
      if (separatorIndex > -1) {
        document.title = `${current.slice(0, separatorIndex)} | ${siteName}`;
      } else {
        document.title = tagline ? `${siteName} - ${tagline}` : siteName;
      }
    }

    // Update (or create) the favicon link.
    if (faviconUrl) {
      let link = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = faviconUrl;
    }
  }, [siteSettings]);

  return null;
};

export default DynamicBranding;
