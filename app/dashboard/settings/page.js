


// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import DashboardLayout from "@/components/Dashboard/DashboardLayout";
// import { useAuth } from "@/context/AuthContext";
// import { useData } from "@/context/DataContext";
// import { normalizeRole } from "@/config/dashboardRoutes";
// import { useRouter, useSearchParams } from "next/navigation";
// import { getUserByUid, updateUser } from "@/services/userService";
// import {
//   getSiteSettings,
//   updateSiteSettings,
//   uploadBrandingAsset,
//   addHomeSlide,
//   deleteHomeSlide,
//   reorderHomeSlides,
//   addOfferBannerSlide,
//   deleteOfferBannerSlide,
//   reorderOfferBannerSlides,
// } from "@/services/siteSettingsService";
// import {
//   AlertCircle,
//   CheckCircle,
//   Loader,
//   Eye,
//   EyeOff,
//   Lock,
//   User as UserIcon,
//   MapPin,
//   X,
//   Palette,
//   Upload,
//   ImageIcon,
//   Images,
//   Trash2,
//   ArrowUp,
//   ArrowDown,
//   Megaphone
// } from "lucide-react";
// import { FaWhatsapp } from "react-icons/fa";
// import { config } from "@/config/site";
// import {
//   sendPasswordResetEmail,
//   signInWithEmailAndPassword,
//   updatePassword,
// } from "@/config/firebase";
// import { auth } from "@/config/firebase";

// const businessTypeOptions = [
//   "Wholesaler",
//   "Distributor",
//   "Manufacturer",
//   "Supplier",
//   "Exporter/Importer",
//   "Service Provider",
//   "Trading Business",
// ];

// const isKnownBusinessType = (value = "") => businessTypeOptions.includes(value);

// export default function DashboardSettingsPage() {
//   const { userProfile, updateUserProfile, user } = useAuth();
//   const { siteSettings, refreshData } = useData();
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const targetUserId = searchParams.get("userId") || "";
//   const role = normalizeRole(userProfile?.role);
//   const isAdminEditingCustomer = role === "admin" && Boolean(targetUserId);
//   const [loading, setLoading] = useState(false);
//   const [toasts, setToasts] = useState([]);
//   const [activeTab, setActiveTab] = useState("profile");
//   const [showCurrentPassword, setShowCurrentPassword] = useState(false);
//   const [showNewPassword, setShowNewPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [formData, setFormData] = useState({
//     fullName: "",
//     companyName: "",
//     whatsappNumber: "",
//     businessType: "",
//     customBusinessType: "",
//     country: "",
//     address: {
//       street: "",
//       city: "",
//       state: "",
//       postalCode: "",
//       country: "",
//     },
//   });

//   const [passwordData, setPasswordData] = useState({
//     currentPassword: "",
//     newPassword: "",
//     confirmPassword: "",
//   });
//   const [targetProfile, setTargetProfile] = useState(null);
//   const [siteFormData, setSiteFormData] = useState({
//     branding: {
//       siteName: "",
//       tagline: "",
//       logo: { url: "", publicId: "" },
//       favicon: { url: "", publicId: "" },
//     },
//     contact: {
//       footerWhatsAppNumber: "",
//       footerWhatsAppDisplay: "",
//       floatingWhatsAppNumber: "",
//       floatingWhatsAppDisplay: "",
//     },
//     homeSlides: [],
//   });
//   const [logoUploading, setLogoUploading] = useState(false);
//   const [faviconUploading, setFaviconUploading] = useState(false);

//   // ----- Catalog slider draft state -----
//   // Slides are staged locally and only persisted when "Save Slides" is clicked.
//   const [draftSlides, setDraftSlides] = useState([]);
//   const [slidesDirty, setSlidesDirty] = useState(false);
//   const [savingSlides, setSavingSlides] = useState(false);


//     // ----- Offer banner state -----
//   const [offerBannerForm, setOfferBannerForm] = useState({
//     enabled: true,
//     countdownEnabled: true,
//     countdownTargetDate: "",
//   });
//   const [draftOfferSlides, setDraftOfferSlides] = useState([]);
//   const [offerSlidesDirty, setOfferSlidesDirty] = useState(false);
//     const [offerBannerDirty, setOfferBannerDirty] = useState(false);
//   const [savingOfferSlides, setSavingOfferSlides] = useState(false);
//   const [savingOfferBanner, setSavingOfferBanner] = useState(false);

//     // Refs that always hold the LATEST dirty flag, usable inside effects
//     // Refs that always hold the LATEST dirty flag, usable inside effects
//   // without re-triggering them.
//   const slidesDirtyRef = useRef(false);
//   const offerSlidesDirtyRef = useRef(false);
//   const offerBannerDirtyRef = useRef(false);
//   useEffect(() => { slidesDirtyRef.current = slidesDirty; }, [slidesDirty]);
//   useEffect(() => { offerSlidesDirtyRef.current = offerSlidesDirty; }, [offerSlidesDirty]);
//   useEffect(() => { offerBannerDirtyRef.current = offerBannerDirty; }, [offerBannerDirty]);

//   const mapProfileToFormData = (profile = {}) => ({
//     fullName: profile?.fullName || "",
//     companyName: profile?.companyName || "",
//     whatsappNumber: profile?.whatsappNumber || "",
//     businessType: isKnownBusinessType(profile?.businessType)
//       ? profile.businessType
//       : "Other",
//     customBusinessType: isKnownBusinessType(profile?.businessType)
//       ? ""
//       : profile?.businessType || "",
//     country: profile?.country || "",
//     address: {
//       street: profile?.address?.street || "",
//       city: profile?.address?.city || "",
//       state: profile?.address?.state || "",
//       postalCode: profile?.address?.postalCode || "",
//       country: profile?.address?.country || "",
//     },
//   });

//   const mapSiteSettingsToFormData = (settings = {}) => ({
//     branding: {
//       siteName: settings?.branding?.siteName || "",
//       tagline: settings?.branding?.tagline || "",
//       logo: {
//         url: settings?.branding?.logo?.url || "",
//         publicId: settings?.branding?.logo?.publicId || "",
//       },
//       favicon: {
//         url: settings?.branding?.favicon?.url || "",
//         publicId: settings?.branding?.favicon?.publicId || "",
//       },
//     },
//     contact: {
//       footerWhatsAppNumber: settings?.contact?.footerWhatsAppNumber || "",
//       footerWhatsAppDisplay: settings?.contact?.footerWhatsAppDisplay || "",
//       floatingWhatsAppNumber: settings?.contact?.floatingWhatsAppNumber || "",
//       floatingWhatsAppDisplay: settings?.contact?.floatingWhatsAppDisplay || "",
//     },
//     homeSlides: Array.isArray(settings?.homeSlides) ? settings.homeSlides : [],
//   });

//   const sanitizeFormData = (payload = {}) => {
//     const { customBusinessType, ...rest } = payload;

//     return {
//       ...rest,
//       fullName: String(payload?.fullName || "").trim(),
//       companyName: String(payload?.companyName || "").trim(),
//       whatsappNumber: String(payload?.whatsappNumber || "").trim(),
//       businessType:
//         payload?.businessType === "Other"
//           ? String(payload?.customBusinessType || "").trim()
//           : String(payload?.businessType || "").trim(),
//       country: String(payload?.country || "").trim(),
//       address: {
//         street: String(payload?.address?.street || "").trim(),
//         city: String(payload?.address?.city || "").trim(),
//         state: String(payload?.address?.state || "").trim(),
//         postalCode: String(payload?.address?.postalCode || "").trim(),
//         country: String(payload?.address?.country || "").trim(),
//       },
//     };
//   };

//   // Load settings data for self (customer) or selected user (admin edit mode)
//   useEffect(() => {
//     if (userProfile) {
//       if (!["customer", "admin"].includes(role) && !isAdminEditingCustomer) {
//         router.replace("/dashboard");
//         return;
//       }

//       if (isAdminEditingCustomer) {
//         const loadTarget = async () => {
//           setLoading(true);
//           const result = await getUserByUid(targetUserId);
//           if (!result.success || !result.user) {
//             showToast(
//               "error",
//               result.message || "Failed to load selected user",
//             );
//             setLoading(false);
//             return;
//           }

//           setTargetProfile(result.user);
//           setFormData(mapProfileToFormData(result.user));
//           setLoading(false);
//         };

//         loadTarget();
//       } else {
//         setFormData(mapProfileToFormData(userProfile));
//       }
//     }
//   }, [userProfile, router, role, isAdminEditingCustomer, targetUserId]);

//   useEffect(() => {
//     if (role !== "admin" || !siteSettings) return;
//     const mapped = mapSiteSettingsToFormData(siteSettings);
//     setSiteFormData(mapped);
//     // Do NOT clobber staged slides while the user has unsaved changes.
//     setDraftSlides((prev) => {
//       if (slidesDirtyRef.current && prev.length > 0) return prev;
//       return mapped.homeSlides;
//     });
//   }, [role, siteSettings]);


// useEffect(() => {
//   if (role !== "admin" || !siteSettings) return;
//   const ob = siteSettings.offerBanner || {};

//   if (!offerBannerDirtyRef.current) {
//     setOfferBannerForm({
//       enabled: ob.enabled !== false,
//       countdownEnabled: ob.countdownEnabled !== false,
//       countdownTargetDate: ob.countdownTargetDate
//         ? new Date(ob.countdownTargetDate).toISOString().slice(0, 10)
//         : "",
//     });
//   }

//   setDraftOfferSlides((prev) => {
//     if (offerSlidesDirtyRef.current && prev.length > 0) return prev;
//     return Array.isArray(ob.slides) ? ob.slides : [];
//   });
// }, [role, siteSettings]); // note: keep deps; do NOT add offerSlidesDirty here

//   // Revoke object URLs for staged slides on unmount to avoid memory leaks
//   useEffect(() => {
//     return () => {
//       draftSlides.forEach((slide) => {
//         if (slide.isNew && slide.url?.startsWith("blob:")) {
//           URL.revokeObjectURL(slide.url);
//         }
//       });
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const showToast = (type, message) => {
//     const id = `${Date.now()}-${Math.random()}`;
//     setToasts((prev) => [...prev, { id, type, message }]);
//   };

//   const closeToast = (id) => {
//     setToasts((prev) => prev.filter((toast) => toast.id !== id));
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//       ...(name === "businessType" && value !== "Other"
//         ? { customBusinessType: "" }
//         : {}),
//     }));
//   };

//   const handleAddressChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       address: {
//         ...prev.address,
//         [name]: value,
//       },
//     }));
//   };

//   const handleSiteContactChange = (e) => {
//     const { name, value } = e.target;
//     setSiteFormData((prev) => ({
//       ...prev,
//       contact: {
//         ...prev.contact,
//         [name]: value,
//       },
//     }));
//   };

//   const handleBrandingTextChange = (e) => {
//     const { name, value } = e.target;
//     setSiteFormData((prev) => ({
//       ...prev,
//       branding: {
//         ...prev.branding,
//         [name]: value,
//       },
//     }));
//   };

//   const handleBrandingAssetUpload = async (assetType, file) => {
//     if (!file) return;

//     const isLogo = assetType === "logo";
//     const setUploading = isLogo ? setLogoUploading : setFaviconUploading;
//     setUploading(true);

//     try {
//       const result = await uploadBrandingAsset(assetType, file);
//       if (result.success) {
//         setSiteFormData(mapSiteSettingsToFormData(result.settings));
//         if (typeof refreshData === "function") {
//           await refreshData();
//         }
//         showToast(
//           "success",
//           `${isLogo ? "Logo" : "Favicon"} updated successfully!`,
//         );
//       } else {
//         showToast(
//           "error",
//           result.message || `Failed to upload ${isLogo ? "logo" : "favicon"}`,
//         );
//       }
//     } catch (error) {
//       console.error(`${assetType} upload error:`, error);
//       showToast("error", `An error occurred while uploading the ${assetType}`);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleSubmitBranding = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const result = await updateSiteSettings(siteFormData);
//       if (result.success) {
//         setSiteFormData(mapSiteSettingsToFormData(result.settings || siteFormData));
//         if (typeof refreshData === "function") {
//           await refreshData();
//         }
//         showToast("success", "Branding updated successfully!");
//       } else {
//         showToast("error", result.message || "Failed to update branding");
//       }
//     } catch (error) {
//       console.error("Branding update error:", error);
//       showToast("error", "An error occurred while updating branding");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ----- Catalog slider: local staging handlers -----

//   // const handleAddSlide = (file) => {
//   //   if (!file) return;
//   //   const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
//   //   const previewUrl = URL.createObjectURL(file);

//   //   setDraftSlides((prev) => [
//   //     ...prev,
//   //     { publicId: localId, url: previewUrl, isNew: true, file },
//   //   ]);
//   //   setSlidesDirty(true);
//   // };

//  const handleAddSlide = (fileList) => {
//   const files = Array.isArray(fileList) ? fileList : Array.from(fileList || []);
//   const validFiles = files.filter(Boolean);
//   if (validFiles.length === 0) {
//     showToast("error", "No files selected");
//     return;
//   }

//   const newSlides = validFiles.map((file) => ({
//     publicId: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
//     url: URL.createObjectURL(file),
//     isNew: true,
//     file,
//   }));

//   setDraftSlides((prev) => [...prev, ...newSlides]);
//   setSlidesDirty(true);
// };

//   const handleDeleteSlide = (publicId) => {
//     setDraftSlides((prev) => {
//       const target = prev.find((s) => s.publicId === publicId);
//       if (target?.isNew && target.url?.startsWith("blob:")) {
//         URL.revokeObjectURL(target.url);
//       }
//       return prev.filter((s) => s.publicId !== publicId);
//     });
//     setSlidesDirty(true);
//   };

//   const handleMoveSlide = (index, direction) => {
//     const target = index + direction;
//     if (target < 0 || target >= draftSlides.length) return;

//     setDraftSlides((prev) => {
//       const next = [...prev];
//       [next[index], next[target]] = [next[target], next[index]];
//       return next;
//     });
//     setSlidesDirty(true);
//   };

//   const handleSaveSlides = async () => {
//     setSavingSlides(true);
//     try {
//       const originalIds = (siteFormData.homeSlides || [])
//         .map((s) => s.publicId)
//         .filter(Boolean);
//       const keptExistingIds = draftSlides
//         .filter((s) => !s.isNew)
//         .map((s) => s.publicId);

//       // 1. Delete slides that were removed locally
//       const removedIds = originalIds.filter(
//         (id) => !keptExistingIds.includes(id),
//       );
//       for (const publicId of removedIds) {
//         const res = await deleteHomeSlide(publicId);
//         if (!res.success) {
//           showToast("error", res.message || "Failed to delete a slide");
//           return;
//         }
//       }

//       // 2. Upload new slides and collect their real ids
//       const uploadedMap = {}; // localId -> real publicId
//       for (const slide of draftSlides) {
//         if (!slide.isNew) continue;
//         const res = await addHomeSlide(slide.file);
//         if (!res.success) {
//           showToast("error", res.message || "Failed to upload a slide");
//           return;
//         }
//         // Resolve the newly added slide's id from the returned settings
//         const newSlides = res.settings?.homeSlides || [];
//         const existingPublicIds = [
//           ...originalIds.filter((id) => keptExistingIds.includes(id)),
//           ...Object.values(uploadedMap),
//         ];
//         const newlyAdded = newSlides.find(
//           (s) => !existingPublicIds.includes(s.publicId),
//         );
//         if (!newlyAdded) {
//           showToast(
//             "error",
//             "Uploaded slide could not be matched. Please refresh and try again.",
//           );
//           return;
//         }
//         uploadedMap[slide.publicId] = newlyAdded.publicId;
//       }

//       // 3. Persist the desired final order
//       const desiredOrder = draftSlides
//         .map((slide) =>
//           slide.isNew ? uploadedMap[slide.publicId] : slide.publicId,
//         )
//         .filter(Boolean);

//       if (desiredOrder.length > 1) {
//         const orderRes = await reorderHomeSlides(desiredOrder);
//         if (!orderRes.success) {
//           showToast("error", orderRes.message || "Failed to reorder slides");
//           return;
//         }
//       }

//       // 4. Refresh from source of truth
//       let latestSettings = null;
//       if (typeof getSiteSettings === "function") {
//         latestSettings = await getSiteSettings();
//       }

//       // Revoke blob URLs for uploaded slides
//       draftSlides.forEach((slide) => {
//         if (slide.isNew && slide.url?.startsWith("blob:")) {
//           URL.revokeObjectURL(slide.url);
//         }
//       });

//       if (latestSettings) {
//         const mapped = mapSiteSettingsToFormData(latestSettings);
//         setSiteFormData(mapped);
//         setDraftSlides(mapped.homeSlides);
//       } else {
//         // Fallback: rebuild from desired order + known urls
//         const resolvedSlides = desiredOrder.map((publicId) => {
//           const draft = draftSlides.find(
//             (s) => (!s.isNew && s.publicId === publicId) ||
//               (s.isNew && uploadedMap[s.publicId] === publicId),
//           );
//           return {
//             publicId,
//             url: draft?.url || "",
//           };
//         });
//         setSiteFormData((prev) => ({ ...prev, homeSlides: resolvedSlides }));
//         setDraftSlides(resolvedSlides);
//       }

//       setSlidesDirty(false);

//       if (typeof refreshData === "function") {
//         await refreshData();
//       }

//       showToast("success", "Slides saved successfully!");
//     } catch (error) {
//       console.error("Save slides error:", error);
//       showToast("error", "An error occurred while saving slides");
//     } finally {
//       setSavingSlides(false);
//     }
//   };


//   const handleAddOfferSlides = (fileList, durationMs) => {
//   const files = Array.isArray(fileList) ? fileList : Array.from(fileList || []);
//   if (files.length === 0) return;
//   const newSlides = files.map((file) => ({
//     publicId: `local-offer-${Date.now()}-${Math.random().toString(36).slice(2)}`,
//     url: URL.createObjectURL(file),
//     isNew: true,
//     file,
//     durationMs: Number(durationMs) > 0 ? Number(durationMs) : 5000,
//   }));
//   setDraftOfferSlides((prev) => [...prev, ...newSlides]);
//   setOfferSlidesDirty(true);
// };

// const handleDeleteOfferSlide = (publicId) => {
//   setDraftOfferSlides((prev) => {
//     const t = prev.find((s) => s.publicId === publicId);
//     if (t?.isNew && t.url?.startsWith("blob:")) URL.revokeObjectURL(t.url);
//     return prev.filter((s) => s.publicId !== publicId);
//   });
//   setOfferSlidesDirty(true);
// };

// const handleMoveOfferSlide = (index, dir) => {
//   const t = index + dir;
//   if (t < 0 || t >= draftOfferSlides.length) return;
//   setDraftOfferSlides((prev) => {
//     const n = [...prev];
//     [n[index], n[t]] = [n[t], n[index]];
//     return n;
//   });
//   setOfferSlidesDirty(true);
// };

// const handleOfferDurationChange = (publicId, value) => {
//   const ms = Math.max(1000, Number(value) * 1000 || 5000);
//   setDraftOfferSlides((prev) =>
//     prev.map((s) => (s.publicId === publicId ? { ...s, durationMs: ms } : s)),
//   );
//   setOfferSlidesDirty(true);
// };

// const handleSaveOfferSlides = async () => {
//   setSavingOfferSlides(true);
//   try {
//     // Snapshot persisted + staged
//     const originalIds = (siteSettings?.offerBanner?.slides || []).map((s) => s.publicId).filter(Boolean);
//     const keptExisting = draftOfferSlides.filter((s) => !s.isNew).map((s) => s.publicId);

//     // 1. delete removed
//     for (const id of originalIds.filter((id) => !keptExisting.includes(id))) {
//       const res = await deleteOfferBannerSlide(id);
//       if (!res.success) throw new Error(res.message || "Delete failed");
//     }

//     // 2. upload new, map localId -> real id
//     const map = {};
//     for (const s of draftOfferSlides) {
//       if (!s.isNew) continue;
//       const res = await addOfferBannerSlide(s.file, s.durationMs);
//       if (!res.success) throw new Error(res.message || "Upload failed");
//       const all = res.settings?.offerBanner?.slides || [];
//       const existing = [...keptExisting, ...Object.values(map)];
//       const created = all.find((x) => !existing.includes(x.publicId));
//       if (!created) throw new Error("Uploaded slide could not be matched");
//       map[s.publicId] = created.publicId;
//     }

//     // 3. reorder + persist durations
//     const desired = draftOfferSlides
//       .map((s) => (s.isNew ? map[s.publicId] : s.publicId))
//       .filter(Boolean);
//     const durations = {};
//     draftOfferSlides.forEach((s) => {
//       const id = s.isNew ? map[s.publicId] : s.publicId;
//       if (id) durations[id] = s.durationMs;
//     });

//     if (desired.length > 0) {
//       const res = await reorderOfferBannerSlides(desired, durations);
//       if (!res.success) throw new Error(res.message || "Reorder failed");
//     }

//     // 4. refresh
//       setOfferSlidesDirty(false);
//     if (typeof refreshData === "function") await refreshData();
 
//     showToast("success", "Offer slides saved!");
//   } catch (e) {
//     console.error(e);
//     showToast("error", e.message || "Error saving offer slides");
//   } finally {
//     setSavingOfferSlides(false);
//   }
// };

// const handleSaveOfferBannerSettings = async (e) => {
//   e.preventDefault();
//   setSavingOfferBanner(true);
//   try {
//     const res = await updateSiteSettings({
//       branding: siteFormData.branding,
//       contact: siteFormData.contact,
//       offerBanner: {
//         enabled: offerBannerForm.enabled,
//         countdownEnabled: offerBannerForm.countdownEnabled,
//         countdownTargetDate: offerBannerForm.countdownTargetDate || null,
//         // slides intentionally omitted — managed by the dedicated slide endpoints
//       },
//     });
//   if (!res.success) throw new Error(res.message);
// setOfferBannerDirty(false);          // ← ADD THIS LINE
// if (typeof refreshData === "function") await refreshData();
// showToast("success", "Offer banner settings saved!");
//   } catch (e) {
//     console.error(e);
//     showToast("error", e.message || "Error saving offer banner");
//   } finally {
//     setSavingOfferBanner(false);
//   }
// };

//   const handlePasswordChange = (e) => {
//     const { name, value } = e.target;
//     setPasswordData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleSubmitProfile = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       if (
//         formData.businessType === "Other" &&
//         !String(formData.customBusinessType || "").trim()
//       ) {
//         showToast("error", "Please enter a custom business type");
//         setLoading(false);
//         return;
//       }

//       const payload = sanitizeFormData(formData);
//       const result = isAdminEditingCustomer
//         ? await updateUser(targetUserId, payload)
//         : await updateUserProfile(payload);
//       if (result.success) {
//         if (isAdminEditingCustomer) {
//           const refreshed = await getUserByUid(targetUserId);
//           if (refreshed.success && refreshed.user) {
//             setTargetProfile(refreshed.user);
//             setFormData(mapProfileToFormData(refreshed.user));
//           } else {
//             setTargetProfile((current) => ({
//               ...(current || {}),
//               ...(result.user || {}),
//               ...payload,
//             }));
//             setFormData(payload);
//           }
//         } else {
//           setFormData(payload);
//         }
//         showToast(
//           "success",
//           isAdminEditingCustomer
//             ? "Customer updated successfully!"
//             : "Profile updated successfully!",
//         );
//       } else {
//         showToast("error", result.message || "Failed to update profile");
//       }
//     } catch (error) {
//       console.error("Update profile error:", error);
//       showToast("error", "An error occurred while updating your profile");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmitPassword = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     // Validation
//     if (!passwordData.currentPassword) {
//       showToast("error", "Current password is required");
//       setLoading(false);
//       return;
//     }

//     if (!passwordData.newPassword) {
//       showToast("error", "New password is required");
//       setLoading(false);
//       return;
//     }

//     if (passwordData.newPassword.length < 6) {
//       showToast("error", "New password must be at least 6 characters");
//       setLoading(false);
//       return;
//     }

//     if (passwordData.newPassword !== passwordData.confirmPassword) {
//       showToast("error", "New passwords do not match");
//       setLoading(false);
//       return;
//     }

//     try {
//       if (!auth.currentUser) {
//         showToast("error", "User not authenticated");
//         setLoading(false);
//         return;
//       }

//       // Re-authenticate user with current password
//       await signInWithEmailAndPassword(
//         auth,
//         user.email,
//         passwordData.currentPassword,
//       );

//       // Update password
//       await updatePassword(auth.currentUser, passwordData.newPassword);

//       showToast("success", "Password changed successfully!");
//       setPasswordData({
//         currentPassword: "",
//         newPassword: "",
//         confirmPassword: "",
//       });
//     } catch (error) {
//       console.error("Password change error:", error);
//       if (error.code === "auth/wrong-password") {
//         showToast("error", "Current password is incorrect");
//       } else if (error.code === "auth/weak-password") {
//         showToast("error", "New password is too weak");
//       } else {
//         showToast("error", error.message || "Failed to change password");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmitSiteSettings = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const result = await updateSiteSettings(siteFormData);
//       if (result.success) {
//         setSiteFormData(
//           mapSiteSettingsToFormData(result.settings || siteFormData),
//         );
//         if (typeof refreshData === "function") {
//           await refreshData();
//         }
//         showToast("success", "Website contact settings updated successfully!");
//       } else {
//         showToast(
//           "error",
//           result.message || "Failed to update website contact settings",
//         );
//       }
//     } catch (error) {
//       console.error("Site settings update error:", error);
//       showToast(
//         "error",
//         "An error occurred while updating website contact settings",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const profileView = targetProfile || userProfile;
//   const isGoogleLogin = profileView?.provider === "google";
//   const hasAllGoogleFields =
//     profileView?.whatsappNumber &&
//     profileView?.businessType &&
//     profileView?.country;

//   const tabs = [
//     { id: "profile", label: "Personal Info", icon: UserIcon },
//       ...(!isAdminEditingCustomer && isGoogleLogin === false
//       ? [{ id: "password", label: "Password", icon: Lock }]
//       : []),
//     { id: "address", label: "Address", icon: MapPin },
//     ...(role === "admin"
//       ? [
//           { id: "branding", label: "Branding", icon: Palette },
//           { id: "home-slider", label: "catalog Slider", icon: Images },
//           { id: "offer-banner", label: "Offer Banner", icon: Megaphone },
//           { id: "site-settings", label: "Website Contact", icon: FaWhatsapp },
//         ]
//       : []),
//   ];

//   return (
//     <DashboardLayout>
//       <div className="max-w-5xl mx-auto">
//         {/* Toast Notifications */}
//         <div className="fixed top-6 right-6 z-[100] space-y-3 w-[92vw] max-w-sm">
//           {toasts.map((toast) => {
//             const isSuccess = toast.type === "success";
//             return (
//               <div
//                 key={toast.id}
//                 className={`rounded-xl border shadow-xl p-4 flex items-start gap-3 backdrop-blur-sm ${
//                   isSuccess
//                     ? "bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-300"
//                     : "bg-gradient-to-r from-rose-50 to-red-50 border-rose-300"
//                 }`}
//               >
//                 {isSuccess ? (
//                   <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
//                 ) : (
//                   <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
//                 )}
//                 <p
//                   className={`text-sm font-semibold leading-6 flex-1 ${
//                     isSuccess ? "text-emerald-800" : "text-rose-800"
//                   }`}
//                 >
//                   {toast.message}
//                 </p>
//                 <button
//                   type="button"
//                   onClick={() => closeToast(toast.id)}
//                   className={`rounded-md p-1 transition-colors ${
//                     isSuccess
//                       ? "text-emerald-700 hover:bg-emerald-100"
//                       : "text-rose-700 hover:bg-rose-100"
//                   }`}
//                   aria-label="Close notification"
//                 >
//                   <X className="w-4 h-4" />
//                 </button>
//               </div>
//             );
//           })}
//         </div>

//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
//             {isAdminEditingCustomer ? "Edit Customer" : "Settings & Profile"}
//           </h1>
//           <p className="text-gray-600 mt-2">
//             {isAdminEditingCustomer
//               ? "Update selected customer information"
//               : "Manage your profile and security settings"}
//           </p>
//         </div>

//         {/* Google Login Alert */}
//         {isGoogleLogin && !hasAllGoogleFields && (
//           <div className="mb-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-l-4 border-blue-500 p-5 rounded-xl flex gap-3 shadow-sm">
//             <AlertCircle className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
//             <div>
//               <h3 className="font-bold text-blue-800 text-lg">
//                 Complete Your Profile
//               </h3>
//               <p className="text-sm text-blue-700 mt-1">
//                 You signed in with Google. Please provide your WhatsApp number,
//                 business type, and country to complete your profile.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Tabs */}
//         <div className="flex gap-2 mb-8 bg-white rounded-xl shadow-lg p-1.5 border border-gray-100">
//           {tabs.map((tab) => {
//             const Icon = tab.icon;
//             return (
//               <button
//                 key={tab.id}
//                 onClick={() => setActiveTab(tab.id)}
//                 className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
//                   activeTab === tab.id
//                     ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg scale-105"
//                     : "text-gray-700 hover:bg-gray-100 hover:text-teal-600"
//                 }`}
//               >
//                 <Icon className="w-5 h-5" />
//                 {tab.label}
//               </button>
//             );
//           })}
//         </div>

//         {/* Tab Content */}
//         <div className="bg-white rounded-xl shadow-xl border border-gray-100">
//           {/* Profile Tab */}
//           {activeTab === "profile" && (
//             <div className="p-10">
//               <div className="mb-8">
//                 <h2 className="text-3xl font-bold text-gray-800">
//                   Personal Information
//                 </h2>
//                 <p className="text-gray-600 mt-2">
//                   Update your personal details
//                 </p>
//               </div>
//               <form onSubmit={handleSubmitProfile} className="space-y-7">
//                 {/* Full Name */}
//                 <div>
//                   <label className="block text-sm font-bold text-gray-800 mb-3">
//                     Full Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     name="fullName"
//                     value={formData.fullName}
//                     onChange={handleChange}
//                     className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                     placeholder="Enter your full name"
//                     required
//                   />
//                 </div>

//                 {/* Email (Read-only) */}
//                 <div>
//                   <label className="block text-sm font-bold text-gray-800 mb-3">
//                     Email
//                   </label>
//                   <input
//                     type="email"
//                     value={profileView?.email || ""}
//                     readOnly
//                     className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl bg-gray-100 text-gray-600 cursor-not-allowed font-medium"
//                   />
//                   <p className="text-xs text-gray-500 mt-2 font-medium">
//                     Email cannot be changed
//                   </p>
//                 </div>

//                 {/* Company Name */}
//                 <div>
//                   <label className="block text-sm font-bold text-gray-800 mb-3">
//                     Company Name
//                   </label>
//                   <input
//                     type="text"
//                     name="companyName"
//                     value={formData.companyName}
//                     onChange={handleChange}
//                     className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                     placeholder="Enter your company name"
//                   />
//                 </div>

//                 {/* Grid: WhatsApp and Business Type */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       WhatsApp Number
//                       {isGoogleLogin && !formData.whatsappNumber && (
//                         <span className="text-red-500">*</span>
//                       )}
//                     </label>
//                     <input
//                       type="tel"
//                       name="whatsappNumber"
//                       value={formData.whatsappNumber}
//                       onChange={handleChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="+1234567890"
//                       required={isGoogleLogin && !formData.whatsappNumber}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       Business Type
//                       {isGoogleLogin && !formData.businessType && (
//                         <span className="text-red-500">*</span>
//                       )}
//                     </label>
//                     <select
//                       name="businessType"
//                       value={formData.businessType}
//                       onChange={handleChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium cursor-pointer"
//                       required={isGoogleLogin && !formData.businessType}
//                     >
//                       <option value="">Select business type</option>
//                       {businessTypeOptions.map((option) => (
//                         <option key={option} value={option}>
//                           {option === "Exporter/Importer"
//                             ? "Exporter / Importer"
//                             : option}
//                         </option>
//                       ))}
//                       <option value="Other">Other</option>
//                     </select>
//                   </div>
//                   {formData.businessType === "Other" && (
//                     <div className="mt-4">
//                       <label className="block text-sm font-bold text-gray-800 mb-3">
//                         Other Business Type
//                         {isGoogleLogin && !formData.customBusinessType && (
//                           <span className="text-red-500">*</span>
//                         )}
//                       </label>
//                       <input
//                         type="text"
//                         name="customBusinessType"
//                         value={formData.customBusinessType}
//                         onChange={handleChange}
//                         className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                         placeholder="Enter your business type"
//                         required={isGoogleLogin && !formData.customBusinessType}
//                       />
//                     </div>
//                   )}
//                 </div>

//                 {/* Country */}
//                 <div>
//                   <label className="block text-sm font-bold text-gray-800 mb-3">
//                     Country
//                     {isGoogleLogin && !formData.country && (
//                       <span className="text-red-500">*</span>
//                     )}
//                   </label>
//                   <input
//                     type="text"
//                     name="country"
//                     value={formData.country}
//                     onChange={handleChange}
//                     className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                     placeholder="Enter your country"
//                     required={isGoogleLogin && !formData.country}
//                   />
//                 </div>

//                 {/* Submit Button */}
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
//                 >
//                   {loading ? (
//                     <>
//                       <Loader className="w-5 h-5 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     "Save Personal Info"
//                   )}
//                 </button>
//               </form>
//             </div>
//           )}

//           {/* Address Tab */}
//           {activeTab === "address" && (
//             <div className="p-10">
//               <div className="mb-8">
//                 <h2 className="text-3xl font-bold text-gray-800">
//                   Delivery Address
//                 </h2>
//                 <p className="text-gray-600 mt-2">
//                   Add or update your delivery address
//                 </p>
//               </div>
//               <form onSubmit={handleSubmitProfile} className="space-y-7">
//                 {/* Street Address */}
//                 <div>
//                   <label className="block text-sm font-bold text-gray-800 mb-3">
//                     Street Address
//                   </label>
//                   <input
//                     type="text"
//                     name="street"
//                     value={formData.address.street}
//                     onChange={handleAddressChange}
//                     className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                     placeholder="123 Main Street"
//                   />
//                 </div>

//                 {/* Grid: City and State */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       City
//                     </label>
//                     <input
//                       type="text"
//                       name="city"
//                       value={formData.address.city}
//                       onChange={handleAddressChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="New York"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       State/Province
//                     </label>
//                     <input
//                       type="text"
//                       name="state"
//                       value={formData.address.state}
//                       onChange={handleAddressChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="NY"
//                     />
//                   </div>
//                 </div>

//                 {/* Grid: Postal Code and Country */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       Postal Code
//                     </label>
//                     <input
//                       type="text"
//                       name="postalCode"
//                       value={formData.address.postalCode}
//                       onChange={handleAddressChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="10001"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       Country
//                     </label>
//                     <input
//                       type="text"
//                       name="country"
//                       value={formData.address.country}
//                       onChange={handleAddressChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="United States"
//                     />
//                   </div>
//                 </div>

//                 {/* Address Preview */}
//                 {(formData.address.street ||
//                   formData.address.city ||
//                   formData.address.state ||
//                   formData.address.postalCode ||
//                   formData.address.country) && (
//                   <div className="bg-gradient-to-br from-teal-50 to-cyan-50 p-6 rounded-xl border-2 border-teal-200 mt-8">
//                     <p className="text-sm font-bold text-teal-800 mb-3 flex items-center gap-2">
//                       <MapPin className="w-5 h-5" /> Address Preview:
//                     </p>
//                     <div className="text-gray-700 font-medium leading-relaxed text-lg">
//                       {formData.address.street && (
//                         <div>{formData.address.street}</div>
//                       )}
//                       {(formData.address.city ||
//                         formData.address.state ||
//                         formData.address.postalCode) && (
//                         <div>
//                           {[
//                             formData.address.city,
//                             formData.address.state,
//                             formData.address.postalCode,
//                           ]
//                             .filter(Boolean)
//                             .join(", ")}
//                         </div>
//                       )}
//                       {formData.address.country && (
//                         <div>{formData.address.country}</div>
//                       )}
//                     </div>
//                   </div>
//                 )}

//                 {/* Submit Button */}
//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
//                 >
//                   {loading ? (
//                     <>
//                       <Loader className="w-5 h-5 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     "Save Address"
//                   )}
//                 </button>
//               </form>
//             </div>
//           )}

//           {/* Password Tab - Only for email users */}
//           {activeTab === "password" &&
//             !isAdminEditingCustomer &&
//             isGoogleLogin === false && (
//               <div className="p-10">
//                 <div className="mb-8">
//                   <h2 className="text-3xl font-bold text-gray-800">
//                     Change Password
//                   </h2>
//                   <p className="text-gray-600 mt-2">
//                     Keep your account secure by using a strong password
//                   </p>
//                 </div>

//                 <form onSubmit={handleSubmitPassword} className="space-y-7">
//                   {/* Grid: Current Password and New Password */}
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                     {/* Current Password */}
//                     <div>
//                       <label className="block text-sm font-bold text-gray-800 mb-3">
//                         Current Password <span className="text-red-500">*</span>
//                       </label>
//                       <div className="relative">
//                         <input
//                           type={showCurrentPassword ? "text" : "password"}
//                           name="currentPassword"
//                           value={passwordData.currentPassword}
//                           onChange={handlePasswordChange}
//                           className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
//                           placeholder="Enter current password"
//                           required
//                         />
//                         <button
//                           type="button"
//                           onClick={() =>
//                             setShowCurrentPassword(!showCurrentPassword)
//                           }
//                           className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
//                         >
//                           {showCurrentPassword ? (
//                             <EyeOff className="w-5 h-5" />
//                           ) : (
//                             <Eye className="w-5 h-5" />
//                           )}
//                         </button>
//                       </div>
//                     </div>

//                     {/* New Password */}
//                     <div>
//                       <label className="block text-sm font-bold text-gray-800 mb-3">
//                         New Password <span className="text-red-500">*</span>
//                       </label>
//                       <div className="relative">
//                         <input
//                           type={showNewPassword ? "text" : "password"}
//                           name="newPassword"
//                           value={passwordData.newPassword}
//                           onChange={handlePasswordChange}
//                           className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
//                           placeholder="Enter new password"
//                           required
//                         />
//                         <button
//                           type="button"
//                           onClick={() => setShowNewPassword(!showNewPassword)}
//                           className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
//                         >
//                           {showNewPassword ? (
//                             <EyeOff className="w-5 h-5" />
//                           ) : (
//                             <Eye className="w-5 h-5" />
//                           )}
//                         </button>
//                       </div>
//                       <p className="text-xs text-gray-600 mt-2 font-medium">
//                         At least 6 characters
//                       </p>
//                     </div>
//                   </div>

//                   {/* Confirm Password */}
//                   <div className="md:col-span-1">
//                     <label className="block text-sm font-bold text-gray-800 mb-3">
//                       Confirm Password <span className="text-red-500">*</span>
//                     </label>
//                     <div className="relative max-w-md">
//                       <input
//                         type={showConfirmPassword ? "text" : "password"}
//                         name="confirmPassword"
//                         value={passwordData.confirmPassword}
//                         onChange={handlePasswordChange}
//                         className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
//                         placeholder="Confirm new password"
//                         required
//                       />
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setShowConfirmPassword(!showConfirmPassword)
//                         }
//                         className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
//                       >
//                         {showConfirmPassword ? (
//                           <EyeOff className="w-5 h-5" />
//                         ) : (
//                           <Eye className="w-5 h-5" />
//                         )}
//                       </button>
//                     </div>
//                   </div>

//                   {/* Password Requirements */}
//                   <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200 mt-8">
//                     <p className="text-sm font-bold text-blue-900 mb-3">
//                       Password Requirements:
//                     </p>
//                     <ul className="text-sm text-blue-800 space-y-2 font-medium">
//                       <li className="flex items-center gap-2">
//                         ✓ At least 6 characters long
//                       </li>
//                       <li className="flex items-center gap-2">
//                         ✓ Mix of letters, numbers, and symbols recommended
//                       </li>
//                       <li className="flex items-center gap-2">
//                         ✓ Avoid using personal information
//                       </li>
//                     </ul>
//                   </div>

//                   {/* Submit Button */}
//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full md:w-auto bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
//                   >
//                     {loading ? (
//                       <>
//                         <Loader className="w-5 h-5 animate-spin" />
//                         Updating Password...
//                       </>
//                     ) : (
//                       "Change Password"
//                     )}
//                   </button>
//                 </form>
//               </div>
//             )}

//           {/* Branding Tab - Admin Only */}
//           {activeTab === "branding" && role === "admin" && (
//             <div className="p-10">
//               <div className="mb-8">
//                 <h2 className="text-3xl font-bold text-gray-800">
//                   Site Branding
//                 </h2>
//                 <p className="text-gray-600 mt-2">
//                   Control the site name, logo, and favicon. Changes apply across
//                   the entire website and dashboard.
//                 </p>
//               </div>

//               <form onSubmit={handleSubmitBranding} className="space-y-7">
//                 {/* Site Name + Tagline */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Site Name
//                     </label>
//                     <input
//                       type="text"
//                       name="siteName"
//                       value={siteFormData.branding.siteName}
//                       onChange={handleBrandingTextChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="Asian Import Export Co LTD"
//                     />
//                   </div>

//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Tagline
//                     </label>
//                     <input
//                       type="text"
//                       name="tagline"
//                       value={siteFormData.branding.tagline}
//                       onChange={handleBrandingTextChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="Global Trade Solutions"
//                     />
//                   </div>
//                 </div>

//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full md:w-auto bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
//                 >
//                   {loading ? (
//                     <>
//                       <Loader className="w-5 h-5 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     "Save Name & Tagline"
//                   )}
//                 </button>
//               </form>

//               {/* Logo + Favicon upload */}
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-10">
//                 {/* Logo */}
//                 <div className="rounded-xl border-2 border-gray-200 p-6">
//                   <label className="block text-sm font-bold text-gray-800 mb-4">
//                     Logo
//                   </label>
//                   <div className="flex items-center gap-4 mb-4">
//                     <div className="w-28 h-20 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
//                       {siteFormData.branding.logo.url ? (
//                         // eslint-disable-next-line @next/next/no-img-element
//                         <img
//                           src={siteFormData.branding.logo.url}
//                           alt="Logo preview"
//                           className="max-h-full max-w-full object-contain"
//                         />
//                       ) : (
//                         <ImageIcon className="w-8 h-8 text-gray-300" />
//                       )}
//                     </div>
//                     <p className="text-xs text-gray-500 font-medium">
//                       Recommended: transparent PNG/SVG, around 150×48px.
//                     </p>
//                   </div>
//                   <label className="inline-flex items-center gap-2 cursor-pointer bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md">
//                     {logoUploading ? (
//                       <>
//                         <Loader className="w-4 h-4 animate-spin" />
//                         Uploading...
//                       </>
//                     ) : (
//                       <>
//                         <Upload className="w-4 h-4" />
//                         Upload Logo
//                       </>
//                     )}
//                     <input
//                       type="file"
//                       accept="image/*"
//                       className="hidden"
//                       disabled={logoUploading}
//                       onChange={(e) => {
//                         const file = e.target.files?.[0];
//                         e.target.value = "";
//                         handleBrandingAssetUpload("logo", file);
//                       }}
//                     />
//                   </label>
//                 </div>

//                 {/* Favicon */}
//                 <div className="rounded-xl border-2 border-gray-200 p-6">
//                   <label className="block text-sm font-bold text-gray-800 mb-4">
//                     Favicon
//                   </label>
//                   <div className="flex items-center gap-4 mb-4">
//                     <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
//                       {siteFormData.branding.favicon.url ? (
//                         // eslint-disable-next-line @next/next/no-img-element
//                         <img
//                           src={siteFormData.branding.favicon.url}
//                           alt="Favicon preview"
//                           className="max-h-full max-w-full object-contain"
//                         />
//                       ) : (
//                         <ImageIcon className="w-7 h-7 text-gray-300" />
//                       )}
//                     </div>
//                     <p className="text-xs text-gray-500 font-medium">
//                       Recommended: square PNG/ICO, 32×32px or 64×64px.
//                     </p>
//                   </div>
//                   <label className="inline-flex items-center gap-2 cursor-pointer bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md">
//                     {faviconUploading ? (
//                       <>
//                         <Loader className="w-4 h-4 animate-spin" />
//                         Uploading...
//                       </>
//                     ) : (
//                       <>
//                         <Upload className="w-4 h-4" />
//                         Upload Favicon
//                       </>
//                     )}
//                     <input
//                       type="file"
//                       accept="image/*,.ico"
//                       className="hidden"
//                       disabled={faviconUploading}
//                       onChange={(e) => {
//                         const file = e.target.files?.[0];
//                         e.target.value = "";
//                         handleBrandingAssetUpload("favicon", file);
//                       }}
//                     />
//                   </label>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Home Slider Tab - Admin Only (Staged / Save-on-click) */}
//           {activeTab === "home-slider" && role === "admin" && (
//             <div className="p-10">
//               <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
//                 <div>
//                   <h2 className="text-3xl font-bold text-gray-800">
//                     Home Page Slider
//                   </h2>
//                   <p className="text-gray-600 mt-2">
//                     Stage new images, remove or reorder them, then click{" "}
//                     <span className="font-semibold text-teal-700">
//                       Save Slides
//                     </span>{" "}
//                     to apply changes to the live site.
//                   </p>
//                      <p className="text-sm text-gray-400 font-medium">
//                 (Tip: Use   images (around 465 × 644px) for the best fit.)
               
//                 </p>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-3">
//                   {slidesDirty && (
//                     <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
//                       Unsaved changes
//                     </span>
//                   )}
//                  <label className="inline-flex items-center gap-2 cursor-pointer bg-white border-2 border-teal-600 text-teal-700 hover:bg-teal-50 font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md whitespace-nowrap">
//   <Upload className="w-4 h-4" />
//   Add Slides
//   <input
//     type="file"
//     accept="image/*"
//     multiple
//     className="hidden"
//     disabled={savingSlides}
//    onChange={(e) => {
//   const files = Array.from(e.target.files || []); // materialize first
//   e.target.value = "";                            // now safe to reset
//   handleAddSlide(files);
// }}
//   />
// </label>
//                   <button
//                     type="button"
//                     onClick={handleSaveSlides}
//                     disabled={!slidesDirty || savingSlides}
//                     className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-2.5 px-6 rounded-xl transition-all duration-300 shadow-md disabled:cursor-not-allowed whitespace-nowrap"
//                   >
//                     {savingSlides ? (
//                       <>
//                         <Loader className="w-4 h-4 animate-spin" />
//                         Saving...
//                       </>
//                     ) : (
//                       <>
//                         <CheckCircle className="w-4 h-4" />
//                         Save Slides
//                       </>
//                     )}
//                   </button>
//                 </div>
//               </div>

//               {draftSlides.length === 0 ? (
//                 <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
//                   <Images className="w-12 h-12 text-gray-300 mx-auto mb-3" />
//                   <p className="text-gray-600 font-medium">
//                     No custom slides yet. Click{" "}
//                     <span className="font-semibold">Add Slide</span> to upload
//                     images, then click{" "}
//                     <span className="font-semibold">Save Slides</span> to apply.
//                   </p>
//                 </div>
//               ) : (
//                 <div className="space-y-4">
//                   {draftSlides.map((slide, index) => (
//                     <div
//                       key={slide.publicId || index}
//                       className="flex items-center gap-4 rounded-xl border-2 border-gray-200 p-4"
//                     >
//                       <span className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center">
//                         {index + 1}
//                       </span>
//                       <div className="w-40 h-24 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
//                         {/* eslint-disable-next-line @next/next/no-img-element */}
//                         <img
//                           src={slide.url}
//                           alt={`Slide ${index + 1}`}
//                           className="max-h-full max-w-full object-contain"
//                         />
//                       </div>
//                       {slide.isNew && (
//                         <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded">
//                           NEW
//                         </span>
//                       )}
//                       <div className="flex-1" />
//                       <div className="flex items-center gap-2">
//                         <button
//                           type="button"
//                           onClick={() => handleMoveSlide(index, -1)}
//                           disabled={savingSlides || index === 0}
//                           className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//                           aria-label="Move up"
//                         >
//                           <ArrowUp className="w-4 h-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleMoveSlide(index, 1)}
//                           disabled={
//                             savingSlides || index === draftSlides.length - 1
//                           }
//                           className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//                           aria-label="Move down"
//                         >
//                           <ArrowDown className="w-4 h-4" />
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleDeleteSlide(slide.publicId)}
//                           disabled={savingSlides}
//                           className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
//                           aria-label="Delete slide"
//                         >
//                           <Trash2 className="w-4 h-4" />
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

            
//             </div>
//           )}

//           {/* Website Contact Tab - Admin Only */}
//           {activeTab === "site-settings" && role === "admin" && (
//             <div className="p-10">
//               <div className="mb-8">
//                 <h2 className="text-3xl font-bold text-gray-800">
//                   Website Contact Settings
//                 </h2>
//                 <p className="text-gray-600 mt-2">
//                   Control the WhatsApp details shown in the footer and the
//                   floating contact button.
//                 </p>
//               </div>

//               <form onSubmit={handleSubmitSiteSettings} className="space-y-7">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Footer WhatsApp Display
//                     </label>
//                     <input
//                       type="text"
//                       name="footerWhatsAppDisplay"
//                       value={siteFormData.contact.footerWhatsAppDisplay}
//                       onChange={handleSiteContactChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="+1 808-301-5788"
//                     />
//                   </div>

//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Footer WhatsApp Number
//                     </label>
//                     <input
//                       type="text"
//                       name="footerWhatsAppNumber"
//                       value={siteFormData.contact.footerWhatsAppNumber}
//                       onChange={handleSiteContactChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="18083015788"
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Floating WhatsApp Display
//                     </label>
//                     <input
//                       type="text"
//                       name="floatingWhatsAppDisplay"
//                       value={siteFormData.contact.floatingWhatsAppDisplay}
//                       onChange={handleSiteContactChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="+1 (808) 301-5788"
//                     />
//                   </div>

//                   <div className="space-y-3">
//                     <label className="block text-sm font-bold text-gray-800">
//                       Floating WhatsApp Number
//                     </label>
//                     <input
//                       type="text"
//                       name="floatingWhatsAppNumber"
//                       value={siteFormData.contact.floatingWhatsAppNumber}
//                       onChange={handleSiteContactChange}
//                       className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
//                       placeholder="18083015788"
//                     />
//                   </div>
//                 </div>

//                 <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200">
//                   <p className="text-sm font-bold text-blue-900 mb-2">
//                     Preview
//                   </p>
//                   <p className="text-sm text-blue-800 font-medium">
//                     Footer:{" "}
//                     {siteFormData.contact.footerWhatsAppDisplay || "Not set"}
//                   </p>
//                   <p className="text-sm text-blue-800 font-medium">
//                     Floating:{" "}
//                     {siteFormData.contact.floatingWhatsAppDisplay || "Not set"}
//                   </p>
//                 </div>

//                 <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
//                 >
//                   {loading ? (
//                     <>
//                       <Loader className="w-5 h-5 animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     "Save Website Contact"
//                   )}
//                 </button>
//               </form>
//             </div>
//           )}
//           {activeTab === "offer-banner" && role === "admin" && (
//   <div className="p-10">
//     <div className="mb-8">
//       <h2 className="text-3xl font-bold text-gray-800">Offer Banner</h2>
//       <p className="text-gray-600 mt-2">
//         Manage banner slides (each with its own display time) and the countdown.
//       </p>
//     </div>

//     {/* Master toggles */}
//     <form onSubmit={handleSaveOfferBannerSettings} className="space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
//         <label className="flex items-center gap-3 cursor-pointer">
//          <input
//   type="checkbox"
//   checked={offerBannerForm.enabled}
//   onChange={(e) => {
//     setOfferBannerDirty(true);
//     setOfferBannerForm((p) => ({ ...p, enabled: e.target.checked }));
//   }}
//   className="w-5 h-5 accent-teal-600"
// />
//           <span className="text-sm font-bold text-gray-800">Show banner on site</span>
//         </label>

//         <label className="flex items-center gap-3 cursor-pointer">
//          <input
//   type="checkbox"
//   checked={offerBannerForm.countdownEnabled}
//   onChange={(e) => {
//     setOfferBannerDirty(true);
//     setOfferBannerForm((p) => ({
//       ...p,
//       countdownEnabled: e.target.checked,
//     }));
//   }}
//   className="w-5 h-5 accent-teal-600"
// />
//           <span className="text-sm font-bold text-gray-800">Show countdown timer</span>
//         </label>
//       </div>

//       <div>
//         <label className="block text-sm font-bold text-gray-800 mb-3">
//           Countdown Target Date
//         </label>
//        <input
//   type="date"
//   value={offerBannerForm.countdownTargetDate}
//   onChange={(e) => {
//     setOfferBannerDirty(true);
//     setOfferBannerForm((p) => ({
//       ...p,
//       countdownTargetDate: e.target.value,
//     }));
//   }}
//   className="w-full md:w-72 px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500"
// />
//       </div>

//     <div className="flex items-center gap-3">
//   {offerBannerDirty && (
//     <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
//       Unsaved changes
//     </span>
//   )}
//   <button
//     type="submit"
//     disabled={savingOfferBanner}
//     className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg"
//   >
//     {savingOfferBanner ? "Saving..." : "Save Banner Settings"}
//   </button>
// </div>
//     </form>

//     {/* Slides manager */}
//     <div className="mt-12">
//       <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
//         <h3 className="text-xl font-bold text-gray-800">Banner Slides</h3>
//         <div className="flex items-center gap-3">
//           {offerSlidesDirty && (
//             <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
//               Unsaved changes
//             </span>
//           )}
//           <label className="inline-flex items-center gap-2 cursor-pointer bg-white border-2 border-teal-600 text-teal-700 hover:bg-teal-50 font-bold py-2.5 px-5 rounded-xl shadow-md">
//             <Upload className="w-4 h-4" /> Add Slides
//             <input
//               type="file"
//               accept="image/*"
//               multiple
//               className="hidden"
//               disabled={savingOfferSlides}
//               onChange={(e) => {
//                 const files = Array.from(e.target.files || []);
//                 e.target.value = "";
//                 handleAddOfferSlides(files, 5000);
//               }}
//             />
//           </label>
//           <button
//             type="button"
//             onClick={handleSaveOfferSlides}
//             disabled={!offerSlidesDirty || savingOfferSlides}
//             className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-2.5 px-6 rounded-xl shadow-md disabled:cursor-not-allowed"
//           >
//             {savingOfferSlides ? (
//               <><Loader className="w-4 h-4 animate-spin" /> Saving...</>
//             ) : (
//               <><CheckCircle className="w-4 h-4" /> Save Slides</>
//             )}
//           </button>
//         </div>
//       </div>

//       {draftOfferSlides.length === 0 ? (
//         <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-10 text-center text-gray-600">
//           No offer slides yet. Add some, then click Save Slides.
//         </div>
//       ) : (
//         <div className="space-y-4">
//           {draftOfferSlides.map((slide, index) => (
//             <div
//               key={slide.publicId || index}
//               className="flex flex-wrap md:flex-nowrap items-center gap-4 rounded-xl border-2 border-gray-200 p-4"
//             >
//               <span className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center">
//                 {index + 1}
//               </span>
//               <div className="w-40 h-24 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden">
//                 {/* eslint-disable-next-line @next/next/no-img-element */}
//                 <img src={slide.url} alt={`Offer ${index + 1}`} className="max-h-full max-w-full object-contain" />
//               </div>
//               {slide.isNew && (
//                 <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded">NEW</span>
//               )}
//               <div className="flex items-center gap-2">
//                 <label className="text-xs font-bold text-gray-600">Show for</label>
//                 <input
//                   type="number"
//                   min={1}
//                   value={Math.round((slide.durationMs || 5000) / 1000)}
//                   onChange={(e) => handleOfferDurationChange(slide.publicId, e.target.value)}
//                   className="w-20 px-2 py-1.5 border-2 border-gray-300 rounded-lg text-sm"
//                 />
//                 <span className="text-xs text-gray-500">sec</span>
//               </div>
//               <div className="flex-1" />
//               <div className="flex items-center gap-2">
//                 <button type="button" onClick={() => handleMoveOfferSlide(index, -1)} disabled={savingOfferSlides || index === 0} className="p-2 border rounded-lg disabled:opacity-40"><ArrowUp className="w-4 h-4" /></button>
//                 <button type="button" onClick={() => handleMoveOfferSlide(index, 1)} disabled={savingOfferSlides || index === draftOfferSlides.length - 1} className="p-2 border rounded-lg disabled:opacity-40"><ArrowDown className="w-4 h-4" /></button>
//                 <button type="button" onClick={() => handleDeleteOfferSlide(slide.publicId)} disabled={savingOfferSlides} className="p-2 border border-rose-200 text-rose-600 rounded-lg disabled:opacity-40"><Trash2 className="w-4 h-4" /></button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   </div>
// )}
//         </div>

//         {/* Account Information Card */}
//         <div className="mt-10 bg-white rounded-xl shadow-xl border border-gray-100 p-10">
//           <h2 className="text-3xl font-bold text-gray-800 mb-8">
//             Account Information
//           </h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//             <div className="bg-gradient-to-br from-teal-50 via-teal-100 to-cyan-50 p-8 rounded-xl border-2 border-teal-300 shadow-lg hover:shadow-xl transition-all">
//               <p className="text-sm text-teal-700 font-bold uppercase tracking-wider mb-2">
//                 Account Type
//               </p>
//               <p className="text-3xl font-bold text-teal-700 capitalize">
//                 {isAdminEditingCustomer
//                   ? "Customer (Admin Edit)"
//                   : normalizeRole(profileView?.role) || "Customer"}
//               </p>
//             </div>

//             <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-50 p-8 rounded-xl border-2 border-blue-300 shadow-lg hover:shadow-xl transition-all">
//               <p className="text-sm text-blue-700 font-bold uppercase tracking-wider mb-2">
//                 Sign-in Method
//               </p>
//               <p className="text-3xl font-bold text-blue-700 capitalize">
//                 {profileView?.provider === "google" ? "Google" : "Email"}
//               </p>
//             </div>

//             <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-pink-50 p-8 rounded-xl border-2 border-purple-300 shadow-lg hover:shadow-xl transition-all">
//               <p className="text-sm text-purple-700 font-bold uppercase tracking-wider mb-2">
//                 Account Created
//               </p>
//               <p className="text-3xl font-bold text-purple-700">
//                 {profileView?.createdAt
//                   ? new Date(profileView.createdAt).toLocaleDateString()
//                   : "N/A"}
//               </p>
//             </div>

//             <div className="bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 p-8 rounded-xl border-2 border-orange-300 shadow-lg hover:shadow-xl transition-all">
//               <p className="text-sm text-orange-700 font-bold uppercase tracking-wider mb-2">
//                 Last Updated
//               </p>
//               <p className="text-3xl font-bold text-orange-700">
//                 {profileView?.updatedAt
//                   ? new Date(profileView.updatedAt).toLocaleDateString()
//                   : "N/A"}
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }


"use client";

import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import { useRouter, useSearchParams } from "next/navigation";
import { getUserByUid, updateUser } from "@/services/userService";
import {
  getSiteSettings,
  updateSiteSettings,
  uploadBrandingAsset,
  addHomeSlide,
  deleteHomeSlide,
  reorderHomeSlides,
  addOfferBannerSlide,
  deleteOfferBannerSlide,
  reorderOfferBannerSlides,
} from "@/services/siteSettingsService";
import {
  AlertCircle,
  CheckCircle,
  Loader,
  Eye,
  EyeOff,
  Lock,
  User as UserIcon,
  MapPin,
  X,
  Palette,
  Upload,
  ImageIcon,
  Images,
  Trash2,
  ArrowUp,
  ArrowDown,
  Megaphone,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { config } from "@/config/site";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updatePassword,
} from "@/config/firebase";
import { auth } from "@/config/firebase";

const businessTypeOptions = [
  "Wholesaler",
  "Distributor",
  "Manufacturer",
  "Supplier",
  "Exporter/Importer",
  "Service Provider",
  "Trading Business",
];

const isKnownBusinessType = (value = "") => businessTypeOptions.includes(value);

// Convert any date-like value to "YYYY-MM-DD" (for <input type="date">),
// or "" when invalid/empty.
const toDateInputValue = (value) => {
  if (value === null || value === undefined || value === "") return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

// Convert a "YYYY-MM-DD" input value to ISO string, or null.
const fromDateInputValue = (value) => {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

// How long each toast stays on screen before auto-dismissing (ms).
const TOAST_DURATION = 4000;

export default function DashboardSettingsPage() {
  const { userProfile, updateUserProfile, user } = useAuth();
  const { siteSettings, refreshData } = useData();
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get("userId") || "";
  const role = normalizeRole(userProfile?.role);
  const isAdminEditingCustomer = role === "admin" && Boolean(targetUserId);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    companyName: "",
    whatsappNumber: "",
    businessType: "",
    customBusinessType: "",
    country: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    },
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [targetProfile, setTargetProfile] = useState(null);
  const [siteFormData, setSiteFormData] = useState({
    branding: {
      siteName: "",
      tagline: "",
      logo: { url: "", publicId: "" },
      favicon: { url: "", publicId: "" },
    },
    contact: {
      footerWhatsAppNumber: "",
      footerWhatsAppDisplay: "",
      floatingWhatsAppNumber: "",
      floatingWhatsAppDisplay: "",
    },
    homeSlides: [],
  });
  const [logoUploading, setLogoUploading] = useState(false);
  const [faviconUploading, setFaviconUploading] = useState(false);

  // ----- Catalog slider draft state -----
  const [draftSlides, setDraftSlides] = useState([]);
  const [slidesDirty, setSlidesDirty] = useState(false);
  const [savingSlides, setSavingSlides] = useState(false);

  // ----- Offer banner state -----
  const [offerBannerForm, setOfferBannerForm] = useState({
    enabled: true,
    countdownEnabled: true,
    countdownTargetDate: "",
  });
  const [draftOfferSlides, setDraftOfferSlides] = useState([]);
  const [offerSlidesDirty, setOfferSlidesDirty] = useState(false);
  const [offerBannerDirty, setOfferBannerDirty] = useState(false);
  const [savingOfferSlides, setSavingOfferSlides] = useState(false);
  const [savingOfferBanner, setSavingOfferBanner] = useState(false);

  // Refs that always hold the LATEST dirty flag, usable inside effects
  // without re-triggering them.
  const slidesDirtyRef = useRef(false);
  const offerSlidesDirtyRef = useRef(false);
  const offerBannerDirtyRef = useRef(false);
  useEffect(() => {
    slidesDirtyRef.current = slidesDirty;
  }, [slidesDirty]);
  useEffect(() => {
    offerSlidesDirtyRef.current = offerSlidesDirty;
  }, [offerSlidesDirty]);
  useEffect(() => {
    offerBannerDirtyRef.current = offerBannerDirty;
  }, [offerBannerDirty]);

  const mapProfileToFormData = (profile = {}) => ({
    fullName: profile?.fullName || "",
    companyName: profile?.companyName || "",
    whatsappNumber: profile?.whatsappNumber || "",
    businessType: isKnownBusinessType(profile?.businessType)
      ? profile.businessType
      : "Other",
    customBusinessType: isKnownBusinessType(profile?.businessType)
      ? ""
      : profile?.businessType || "",
    country: profile?.country || "",
    address: {
      street: profile?.address?.street || "",
      city: profile?.address?.city || "",
      state: profile?.address?.state || "",
      postalCode: profile?.address?.postalCode || "",
      country: profile?.address?.country || "",
    },
  });

  const mapSiteSettingsToFormData = (settings = {}) => ({
    branding: {
      siteName: settings?.branding?.siteName || "",
      tagline: settings?.branding?.tagline || "",
      logo: {
        url: settings?.branding?.logo?.url || "",
        publicId: settings?.branding?.logo?.publicId || "",
      },
      favicon: {
        url: settings?.branding?.favicon?.url || "",
        publicId: settings?.branding?.favicon?.publicId || "",
      },
    },
    contact: {
      footerWhatsAppNumber: settings?.contact?.footerWhatsAppNumber || "",
      footerWhatsAppDisplay: settings?.contact?.footerWhatsAppDisplay || "",
      floatingWhatsAppNumber: settings?.contact?.floatingWhatsAppNumber || "",
      floatingWhatsAppDisplay: settings?.contact?.floatingWhatsAppDisplay || "",
    },
    homeSlides: Array.isArray(settings?.homeSlides) ? settings.homeSlides : [],
  });

  const sanitizeFormData = (payload = {}) => {
    const { customBusinessType, ...rest } = payload;

    return {
      ...rest,
      fullName: String(payload?.fullName || "").trim(),
      companyName: String(payload?.companyName || "").trim(),
      whatsappNumber: String(payload?.whatsappNumber || "").trim(),
      businessType:
        payload?.businessType === "Other"
          ? String(payload?.customBusinessType || "").trim()
          : String(payload?.businessType || "").trim(),
      country: String(payload?.country || "").trim(),
      address: {
        street: String(payload?.address?.street || "").trim(),
        city: String(payload?.address?.city || "").trim(),
        state: String(payload?.address?.state || "").trim(),
        postalCode: String(payload?.address?.postalCode || "").trim(),
        country: String(payload?.address?.country || "").trim(),
      },
    };
  };

  // Load settings data for self (customer) or selected user (admin edit mode)
  useEffect(() => {
    if (userProfile) {
      if (!["customer", "admin"].includes(role) && !isAdminEditingCustomer) {
        router.replace("/dashboard");
        return;
      }

      if (isAdminEditingCustomer) {
        const loadTarget = async () => {
          setLoading(true);
          const result = await getUserByUid(targetUserId);
          if (!result.success || !result.user) {
            showToast(
              "error",
              result.message || "Failed to load selected user",
            );
            setLoading(false);
            return;
          }

          setTargetProfile(result.user);
          setFormData(mapProfileToFormData(result.user));
          setLoading(false);
        };

        loadTarget();
      } else {
        setFormData(mapProfileToFormData(userProfile));
      }
    }
  }, [userProfile, router, role, isAdminEditingCustomer, targetUserId]);

  useEffect(() => {
    if (role !== "admin" || !siteSettings) return;
    const mapped = mapSiteSettingsToFormData(siteSettings);
    setSiteFormData(mapped);
    // Do NOT clobber staged slides while the user has unsaved changes.
    setDraftSlides((prev) => {
      if (slidesDirtyRef.current && prev.length > 0) return prev;
      return mapped.homeSlides;
    });
  }, [role, siteSettings]);

  // Offer banner: hydrate toggles + slides.
  // Converts countdownTargetDate -> "YYYY-MM-DD" for <input type="date">.
  useEffect(() => {
    if (role !== "admin" || !siteSettings) return;
    const ob = siteSettings.offerBanner || {};

    if (!offerBannerDirtyRef.current) {
      setOfferBannerForm({
        enabled: ob.enabled !== false,
        countdownEnabled: ob.countdownEnabled !== false,
        countdownTargetDate: toDateInputValue(ob.countdownTargetDate),
      });
    }

    setDraftOfferSlides((prev) => {
      if (offerSlidesDirtyRef.current && prev.length > 0) return prev;
      return (Array.isArray(ob.slides) ? ob.slides : []).map((s) => ({
        ...s,
        countdownEnabled:
          typeof s?.countdownEnabled === "boolean"
            ? s.countdownEnabled
            : true,
        countdownTargetDate: toDateInputValue(s?.countdownTargetDate),
      }));
    });
  }, [role, siteSettings]); // note: keep deps; do NOT add offerSlidesDirty here

  // Revoke object URLs for staged slides on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      draftSlides.forEach((slide) => {
        if (slide.isNew && slide.url?.startsWith("blob:")) {
          URL.revokeObjectURL(slide.url);
        }
      });
      draftOfferSlides.forEach((slide) => {
        if (slide.isNew && slide.url?.startsWith("blob:")) {
          URL.revokeObjectURL(slide.url);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------
  // TOAST AUTO-DISMISS
  // Each toast is scheduled to be removed after TOAST_DURATION ms.
  // Manual close clears its own timeout so no leak.
  // ---------------------------------------------------------------
  const toastTimersRef = useRef(new Map());

  const showToast = (type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);

    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
      toastTimersRef.current.delete(id);
    }, TOAST_DURATION);
    toastTimersRef.current.set(id, timer);
  };

  const closeToast = (id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  // Clean up any pending toast timers on unmount.
  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((timer) => clearTimeout(timer));
      toastTimersRef.current.clear();
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "businessType" && value !== "Other"
        ? { customBusinessType: "" }
        : {}),
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleSiteContactChange = (e) => {
    const { name, value } = e.target;
    setSiteFormData((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [name]: value,
      },
    }));
  };

  const handleBrandingTextChange = (e) => {
    const { name, value } = e.target;
    setSiteFormData((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        [name]: value,
      },
    }));
  };

  const handleBrandingAssetUpload = async (assetType, file) => {
    if (!file) return;

    const isLogo = assetType === "logo";
    const setUploading = isLogo ? setLogoUploading : setFaviconUploading;
    setUploading(true);

    try {
      const result = await uploadBrandingAsset(assetType, file);
      if (result.success) {
        setSiteFormData(mapSiteSettingsToFormData(result.settings));
        if (typeof refreshData === "function") {
          await refreshData();
        }
        showToast(
          "success",
          `${isLogo ? "Logo" : "Favicon"} updated successfully!`,
        );
      } else {
        showToast(
          "error",
          result.message || `Failed to upload ${isLogo ? "logo" : "favicon"}`,
        );
      }
    } catch (error) {
      console.error(`${assetType} upload error:`, error);
      showToast("error", `An error occurred while uploading the ${assetType}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitBranding = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // IMPORTANT: only send the branding/contact sections — do NOT send
      // offerBanner here, otherwise the server would treat missing fields
      // as "clear".
      const result = await updateSiteSettings({
        branding: siteFormData.branding,
        contact: siteFormData.contact,
      });
      if (result.success) {
        setSiteFormData(
          mapSiteSettingsToFormData(result.settings || siteFormData),
        );
        if (typeof refreshData === "function") {
          await refreshData();
        }
        showToast("success", "Branding updated successfully!");
      } else {
        showToast("error", result.message || "Failed to update branding");
      }
    } catch (error) {
      console.error("Branding update error:", error);
      showToast("error", "An error occurred while updating branding");
    } finally {
      setLoading(false);
    }
  };

  // ----- Catalog slider: local staging handlers -----

  const handleAddSlide = (fileList) => {
    const files = Array.isArray(fileList)
      ? fileList
      : Array.from(fileList || []);
    const validFiles = files.filter(Boolean);
    if (validFiles.length === 0) {
      showToast("error", "No files selected");
      return;
    }

    const newSlides = validFiles.map((file) => ({
      publicId: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      url: URL.createObjectURL(file),
      isNew: true,
      file,
    }));

    setDraftSlides((prev) => [...prev, ...newSlides]);
    setSlidesDirty(true);
  };

  const handleDeleteSlide = (publicId) => {
    setDraftSlides((prev) => {
      const target = prev.find((s) => s.publicId === publicId);
      if (target?.isNew && target.url?.startsWith("blob:")) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((s) => s.publicId !== publicId);
    });
    setSlidesDirty(true);
  };

  const handleMoveSlide = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= draftSlides.length) return;

    setDraftSlides((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSlidesDirty(true);
  };

  const handleSaveSlides = async () => {
    setSavingSlides(true);
    try {
      const originalIds = (siteFormData.homeSlides || [])
        .map((s) => s.publicId)
        .filter(Boolean);
      const keptExistingIds = draftSlides
        .filter((s) => !s.isNew)
        .map((s) => s.publicId);

      // 1. Delete slides that were removed locally
      const removedIds = originalIds.filter(
        (id) => !keptExistingIds.includes(id),
      );
      for (const publicId of removedIds) {
        const res = await deleteHomeSlide(publicId);
        if (!res.success) {
          showToast("error", res.message || "Failed to delete a slide");
          return;
        }
      }

      // 2. Upload new slides and collect their real ids
      const uploadedMap = {}; // localId -> real publicId
      for (const slide of draftSlides) {
        if (!slide.isNew) continue;
        const res = await addHomeSlide(slide.file);
        if (!res.success) {
          showToast("error", res.message || "Failed to upload a slide");
          return;
        }
        const newSlides = res.settings?.homeSlides || [];
        const existingPublicIds = [
          ...originalIds.filter((id) => keptExistingIds.includes(id)),
          ...Object.values(uploadedMap),
        ];
        const newlyAdded = newSlides.find(
          (s) => !existingPublicIds.includes(s.publicId),
        );
        if (!newlyAdded) {
          showToast(
            "error",
            "Uploaded slide could not be matched. Please refresh and try again.",
          );
          return;
        }
        uploadedMap[slide.publicId] = newlyAdded.publicId;
      }

      // 3. Persist the desired final order
      const desiredOrder = draftSlides
        .map((slide) =>
          slide.isNew ? uploadedMap[slide.publicId] : slide.publicId,
        )
        .filter(Boolean);

      if (desiredOrder.length > 1) {
        const orderRes = await reorderHomeSlides(desiredOrder);
        if (!orderRes.success) {
          showToast("error", orderRes.message || "Failed to reorder slides");
          return;
        }
        // Sync draft from server's canonical order to avoid the dirty-ref race.
        if (orderRes.settings?.homeSlides) {
          setDraftSlides(orderRes.settings.homeSlides);
        }
      }

      // 4. Refresh from source of truth
      let latestSettings = null;
      if (typeof getSiteSettings === "function") {
        latestSettings = await getSiteSettings();
      }

      draftSlides.forEach((slide) => {
        if (slide.isNew && slide.url?.startsWith("blob:")) {
          URL.revokeObjectURL(slide.url);
        }
      });

      if (latestSettings) {
        const mapped = mapSiteSettingsToFormData(latestSettings);
        setSiteFormData(mapped);
        setDraftSlides(mapped.homeSlides);
      } else {
        const resolvedSlides = desiredOrder.map((publicId) => {
          const draft = draftSlides.find(
            (s) =>
              (!s.isNew && s.publicId === publicId) ||
              (s.isNew && uploadedMap[s.publicId] === publicId),
          );
          return { publicId, url: draft?.url || "" };
        });
        setSiteFormData((prev) => ({ ...prev, homeSlides: resolvedSlides }));
        setDraftSlides(resolvedSlides);
      }

      // Clear dirty flag before refresh so the hydration effect doesn't
      // overwrite the fresh order with a stale one.
      setSlidesDirty(false);
      slidesDirtyRef.current = false;

      if (typeof refreshData === "function") {
        await refreshData();
      }

      showToast("success", "Slides saved successfully!");
    } catch (error) {
      console.error("Save slides error:", error);
      showToast("error", "An error occurred while saving slides");
    } finally {
      setSavingSlides(false);
    }
  };

  // ----- Offer banner: local staging handlers -----

  const handleAddOfferSlides = (fileList, durationMs) => {
    const files = Array.isArray(fileList)
      ? fileList
      : Array.from(fileList || []);
    if (files.length === 0) return;
    const newSlides = files.map((file) => ({
      publicId: `local-offer-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`,
      url: URL.createObjectURL(file),
      isNew: true,
      file,
      durationMs: Number(durationMs) > 0 ? Number(durationMs) : 5000,
      countdownEnabled: true,
      countdownTargetDate: "",
    }));
    setDraftOfferSlides((prev) => [...prev, ...newSlides]);
    setOfferSlidesDirty(true);
  };

  const handleDeleteOfferSlide = (publicId) => {
    setDraftOfferSlides((prev) => {
      const t = prev.find((s) => s.publicId === publicId);
      if (t?.isNew && t.url?.startsWith("blob:")) URL.revokeObjectURL(t.url);
      return prev.filter((s) => s.publicId !== publicId);
    });
    setOfferSlidesDirty(true);
  };

  const handleMoveOfferSlide = (index, dir) => {
    const t = index + dir;
    if (t < 0 || t >= draftOfferSlides.length) return;
    setDraftOfferSlides((prev) => {
      const n = [...prev];
      [n[index], n[t]] = [n[t], n[index]];
      return n;
    });
    setOfferSlidesDirty(true);
  };

  const handleOfferDurationChange = (publicId, value) => {
    const ms = Math.max(1000, Number(value) * 1000 || 5000);
    setDraftOfferSlides((prev) =>
      prev.map((s) =>
        s.publicId === publicId ? { ...s, durationMs: ms } : s,
      ),
    );
    setOfferSlidesDirty(true);
  };

  const handleOfferCountdownChange = (publicId, value) => {
    setDraftOfferSlides((prev) =>
      prev.map((s) =>
        s.publicId === publicId ? { ...s, countdownTargetDate: value } : s,
      ),
    );
    setOfferSlidesDirty(true);
  };

  const handleOfferSlideCountdownEnabledChange = (publicId, enabled) => {
    setDraftOfferSlides((prev) =>
      prev.map((s) =>
        s.publicId === publicId ? { ...s, countdownEnabled: enabled } : s,
      ),
    );
    setOfferSlidesDirty(true);
  };

  const handleSaveOfferSlides = async () => {
    setSavingOfferSlides(true);
    try {
      // Snapshot persisted + staged
      const originalIds = (siteSettings?.offerBanner?.slides || [])
        .map((s) => s.publicId)
        .filter(Boolean);
      const keptExisting = draftOfferSlides
        .filter((s) => !s.isNew)
        .map((s) => s.publicId);

      // 1. Delete removed slides
      for (const id of originalIds.filter(
        (id) => !keptExisting.includes(id),
      )) {
        const res = await deleteOfferBannerSlide(id);
        if (!res.success) throw new Error(res.message || "Delete failed");
      }

      // 2. Upload new slides, map localId -> real id
      const map = {};
      for (const s of draftOfferSlides) {
        if (!s.isNew) continue;
        const res = await addOfferBannerSlide(s.file, {
          durationMs: s.durationMs,
          countdownEnabled: s.countdownEnabled !== false,
          countdownTargetDate: fromDateInputValue(s.countdownTargetDate),
        });
        if (!res.success) throw new Error(res.message || "Upload failed");
        const all = res.settings?.offerBanner?.slides || [];
        const existing = [...keptExisting, ...Object.values(map)];
        const created = all.find((x) => !existing.includes(x.publicId));
        if (!created) throw new Error("Uploaded slide could not be matched");
        map[s.publicId] = created.publicId;
      }

      // 3. Reorder + persist durations + countdown config
      const desired = draftOfferSlides
        .map((s) => (s.isNew ? map[s.publicId] : s.publicId))
        .filter(Boolean);

      const durations = {};
      const countdowns = {};
      draftOfferSlides.forEach((s) => {
        const id = s.isNew ? map[s.publicId] : s.publicId;
        if (!id) return;
        durations[id] = s.durationMs;
        countdowns[id] = {
          enabled: s.countdownEnabled !== false,
          targetDate: fromDateInputValue(s.countdownTargetDate),
        };
      });

      if (desired.length > 0) {
        const res = await reorderOfferBannerSlides(
          desired,
          durations,
          countdowns,
        );
        if (!res.success) throw new Error(res.message || "Reorder failed");

        // Sync draft from server's canonical order.
        if (res.settings?.offerBanner?.slides) {
          setDraftOfferSlides(
            res.settings.offerBanner.slides.map((s) => ({
              ...s,
              countdownEnabled: s.countdownEnabled !== false,
              countdownTargetDate: toDateInputValue(s.countdownTargetDate),
            })),
          );
        }
      }

      // Clear dirty flag BEFORE refreshing so the hydration effect doesn't
      // overwrite the fresh order with a stale one.
      setOfferSlidesDirty(false);
      offerSlidesDirtyRef.current = false;

      if (typeof refreshData === "function") await refreshData();

      showToast("success", "Offer slides saved!");
    } catch (e) {
      console.error(e);
      showToast("error", e.message || "Error saving offer slides");
    } finally {
      setSavingOfferSlides(false);
    }
  };

  const handleSaveOfferBannerSettings = async (e) => {
    e.preventDefault();
    setSavingOfferBanner(true);
    try {
      const res = await updateSiteSettings({
        branding: siteFormData.branding,
        contact: siteFormData.contact,
        offerBanner: {
          enabled: offerBannerForm.enabled,
          countdownEnabled: offerBannerForm.countdownEnabled,
          countdownTargetDate: fromDateInputValue(
            offerBannerForm.countdownTargetDate,
          ),
          // slides intentionally omitted — managed by the dedicated slide endpoints
        },
      });
      if (!res.success) throw new Error(res.message);
      setOfferBannerDirty(false);
      offerBannerDirtyRef.current = false;
      if (typeof refreshData === "function") await refreshData();
      showToast("success", "Offer banner settings saved!");
    } catch (e) {
      console.error(e);
      showToast("error", e.message || "Error saving offer banner");
    } finally {
      setSavingOfferBanner(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (
        formData.businessType === "Other" &&
        !String(formData.customBusinessType || "").trim()
      ) {
        showToast("error", "Please enter a custom business type");
        setLoading(false);
        return;
      }

      const payload = sanitizeFormData(formData);
      const result = isAdminEditingCustomer
        ? await updateUser(targetUserId, payload)
        : await updateUserProfile(payload);
      if (result.success) {
        if (isAdminEditingCustomer) {
          const refreshed = await getUserByUid(targetUserId);
          if (refreshed.success && refreshed.user) {
            setTargetProfile(refreshed.user);
            setFormData(mapProfileToFormData(refreshed.user));
          } else {
            setTargetProfile((current) => ({
              ...(current || {}),
              ...(result.user || {}),
              ...payload,
            }));
            setFormData(payload);
          }
        } else {
          setFormData(payload);
        }
        showToast(
          "success",
          isAdminEditingCustomer
            ? "Customer updated successfully!"
            : "Profile updated successfully!",
        );
      } else {
        showToast("error", result.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      showToast("error", "An error occurred while updating your profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!passwordData.currentPassword) {
      showToast("error", "Current password is required");
      setLoading(false);
      return;
    }

    if (!passwordData.newPassword) {
      showToast("error", "New password is required");
      setLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showToast("error", "New password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast("error", "New passwords do not match");
      setLoading(false);
      return;
    }

    try {
      if (!auth.currentUser) {
        showToast("error", "User not authenticated");
        setLoading(false);
        return;
      }

      await signInWithEmailAndPassword(
        auth,
        user.email,
        passwordData.currentPassword,
      );

      await updatePassword(auth.currentUser, passwordData.newPassword);

      showToast("success", "Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error("Password change error:", error);
      if (error.code === "auth/wrong-password") {
        showToast("error", "Current password is incorrect");
      } else if (error.code === "auth/weak-password") {
        showToast("error", "New password is too weak");
      } else {
        showToast("error", error.message || "Failed to change password");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSiteSettings = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Send ONLY the branding/contact sections to avoid clobbering
      // offerBanner fields.
      const result = await updateSiteSettings({
        branding: siteFormData.branding,
        contact: siteFormData.contact,
      });
      if (result.success) {
        setSiteFormData(
          mapSiteSettingsToFormData(result.settings || siteFormData),
        );
        if (typeof refreshData === "function") {
          await refreshData();
        }
        showToast("success", "Website contact settings updated successfully!");
      } else {
        showToast(
          "error",
          result.message || "Failed to update website contact settings",
        );
      }
    } catch (error) {
      console.error("Site settings update error:", error);
      showToast(
        "error",
        "An error occurred while updating website contact settings",
      );
    } finally {
      setLoading(false);
    }
  };

  const profileView = targetProfile || userProfile;
  const isGoogleLogin = profileView?.provider === "google";
  const hasAllGoogleFields =
    profileView?.whatsappNumber &&
    profileView?.businessType &&
    profileView?.country;

  const tabs = [
    { id: "profile", label: "Personal Info", icon: UserIcon },
    ...(!isAdminEditingCustomer && isGoogleLogin === false
      ? [{ id: "password", label: "Password", icon: Lock }]
      : []),
    { id: "address", label: "Address", icon: MapPin },
    ...(role === "admin"
      ? [
          { id: "branding", label: "Branding", icon: Palette },
          { id: "home-slider", label: "catalog Slider", icon: Images },
          { id: "offer-banner", label: "Offer Banner", icon: Megaphone },
          { id: "site-settings", label: "Website Contact", icon: FaWhatsapp },
        ]
      : []),
  ];

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto min-w-0">
        {/* Toast Notifications */}
        <div className="fixed top-6 right-6 z-[100] space-y-3 w-[92vw] max-w-sm">
          {toasts.map((toast) => {
            const isSuccess = toast.type === "success";
            return (
              <div
                key={toast.id}
                className={`rounded-xl border shadow-xl p-4 flex items-start gap-3 backdrop-blur-sm ${
                  isSuccess
                    ? "bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-300"
                    : "bg-gradient-to-r from-rose-50 to-red-50 border-rose-300"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                )}
                <p
                  className={`text-sm font-semibold leading-6 flex-1 ${
                    isSuccess ? "text-emerald-800" : "text-rose-800"
                  }`}
                >
                  {toast.message}
                </p>
                <button
                  type="button"
                  onClick={() => closeToast(toast.id)}
                  className={`rounded-md p-1 transition-colors ${
                    isSuccess
                      ? "text-emerald-700 hover:bg-emerald-100"
                      : "text-rose-700 hover:bg-rose-100"
                  }`}
                  aria-label="Close notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent break-words">
            {isAdminEditingCustomer ? "Edit Customer" : "Settings & Profile"}
          </h1>
          <p className="text-gray-600 mt-2">
            {isAdminEditingCustomer
              ? "Update selected customer information"
              : "Manage your profile and security settings"}
          </p>
        </div>

        {/* Google Login Alert */}
        {isGoogleLogin && !hasAllGoogleFields && (
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-l-4 border-blue-500 p-5 rounded-xl flex gap-3 shadow-sm">
            <AlertCircle className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-blue-800 text-lg">
                Complete Your Profile
              </h3>
              <p className="text-sm text-blue-700 mt-1">
                You signed in with Google. Please provide your WhatsApp number,
                business type, and country to complete your profile.
              </p>
            </div>
          </div>
        )}

        {/* Tabs — horizontally scrollable so they never wrap/overflow */}
        <div className="mb-8 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div
            className="flex flex-nowrap gap-2 p-1.5 overflow-x-auto scroll-smooth
                       [scrollbar-width:none] [-ms-overflow-style:none]
                       [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 sm:px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all duration-300 ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg scale-105"
                      : "text-gray-700 hover:bg-gray-100 hover:text-teal-600"
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content — contained so nothing overflows horizontally */}
        <div className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden min-w-0">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                  Personal Information
                </h2>
                <p className="text-gray-600 mt-2">
                  Update your personal details
                </p>
              </div>
              <form onSubmit={handleSubmitProfile} className="space-y-7">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                {/* Email (Read-only) */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profileView?.email || ""}
                    readOnly
                    className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl bg-gray-100 text-gray-600 cursor-not-allowed font-medium"
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    Email cannot be changed
                  </p>
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                    placeholder="Enter your company name"
                  />
                </div>

                {/* Grid: WhatsApp and Business Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      WhatsApp Number
                      {isGoogleLogin && !formData.whatsappNumber && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="+1234567890"
                      required={isGoogleLogin && !formData.whatsappNumber}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      Business Type
                      {isGoogleLogin && !formData.businessType && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <select
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium cursor-pointer"
                      required={isGoogleLogin && !formData.businessType}
                    >
                      <option value="">Select business type</option>
                      {businessTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option === "Exporter/Importer"
                            ? "Exporter / Importer"
                            : option}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  {formData.businessType === "Other" && (
                    <div className="mt-4">
                      <label className="block text-sm font-bold text-gray-800 mb-3">
                        Other Business Type
                        {isGoogleLogin && !formData.customBusinessType && (
                          <span className="text-red-500">*</span>
                        )}
                      </label>
                      <input
                        type="text"
                        name="customBusinessType"
                        value={formData.customBusinessType}
                        onChange={handleChange}
                        className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                        placeholder="Enter your business type"
                        required={isGoogleLogin && !formData.customBusinessType}
                      />
                    </div>
                  )}
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Country
                    {isGoogleLogin && !formData.country && (
                      <span className="text-red-500">*</span>
                    )}
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                    placeholder="Enter your country"
                    required={isGoogleLogin && !formData.country}
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Personal Info"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Address Tab */}
          {activeTab === "address" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                  Delivery Address
                </h2>
                <p className="text-gray-600 mt-2">
                  Add or update your delivery address
                </p>
              </div>
              <form onSubmit={handleSubmitProfile} className="space-y-7">
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Street Address
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.address.street}
                    onChange={handleAddressChange}
                    className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                    placeholder="123 Main Street"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.address.city}
                      onChange={handleAddressChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      State/Province
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.address.state}
                      onChange={handleAddressChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="NY"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.address.postalCode}
                      onChange={handleAddressChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="10001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.address.country}
                      onChange={handleAddressChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="United States"
                    />
                  </div>
                </div>

                {(formData.address.street ||
                  formData.address.city ||
                  formData.address.state ||
                  formData.address.postalCode ||
                  formData.address.country) && (
                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 p-6 rounded-xl border-2 border-teal-200 mt-8">
                    <p className="text-sm font-bold text-teal-800 mb-3 flex items-center gap-2">
                      <MapPin className="w-5 h-5" /> Address Preview:
                    </p>
                    <div className="text-gray-700 font-medium leading-relaxed text-lg break-words">
                      {formData.address.street && (
                        <div>{formData.address.street}</div>
                      )}
                      {(formData.address.city ||
                        formData.address.state ||
                        formData.address.postalCode) && (
                        <div>
                          {[
                            formData.address.city,
                            formData.address.state,
                            formData.address.postalCode,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </div>
                      )}
                      {formData.address.country && (
                        <div>{formData.address.country}</div>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Address"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Password Tab - Only for email users */}
          {activeTab === "password" &&
            !isAdminEditingCustomer &&
            isGoogleLogin === false && (
              <div className="p-6 sm:p-10 min-w-0">
                <div className="mb-8">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                    Change Password
                  </h2>
                  <p className="text-gray-600 mt-2">
                    Keep your account secure by using a strong password
                  </p>
                </div>

                <form onSubmit={handleSubmitPassword} className="space-y-7">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-3">
                        Current Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showCurrentPassword ? "text" : "password"}
                          name="currentPassword"
                          value={passwordData.currentPassword}
                          onChange={handlePasswordChange}
                          className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
                          placeholder="Enter current password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowCurrentPassword(!showCurrentPassword)
                          }
                          className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
                        >
                          {showCurrentPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-800 mb-3">
                        New Password <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          name="newPassword"
                          value={passwordData.newPassword}
                          onChange={handlePasswordChange}
                          className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
                          placeholder="Enter new password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
                        >
                          {showNewPassword ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-gray-600 mt-2 font-medium">
                        At least 6 characters
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <label className="block text-sm font-bold text-gray-800 mb-3">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative max-w-md">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400 pr-12"
                        placeholder="Confirm new password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-4 top-3.5 text-gray-500 hover:text-teal-600 transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200 mt-8">
                    <p className="text-sm font-bold text-blue-900 mb-3">
                      Password Requirements:
                    </p>
                    <ul className="text-sm text-blue-800 space-y-2 font-medium">
                      <li className="flex items-center gap-2">
                        ✓ At least 6 characters long
                      </li>
                      <li className="flex items-center gap-2">
                        ✓ Mix of letters, numbers, and symbols recommended
                      </li>
                      <li className="flex items-center gap-2">
                        ✓ Avoid using personal information
                      </li>
                    </ul>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full md:w-auto bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Updating Password...
                      </>
                    ) : (
                      "Change Password"
                    )}
                  </button>
                </form>
              </div>
            )}

          {/* Branding Tab - Admin Only */}
          {activeTab === "branding" && role === "admin" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                  Site Branding
                </h2>
                <p className="text-gray-600 mt-2">
                  Control the site name, logo, and favicon. Changes apply across
                  the entire website and dashboard.
                </p>
              </div>

              <form onSubmit={handleSubmitBranding} className="space-y-7">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Site Name
                    </label>
                    <input
                      type="text"
                      name="siteName"
                      value={siteFormData.branding.siteName}
                      onChange={handleBrandingTextChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="Asian Import Export Co LTD"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Tagline
                    </label>
                    <input
                      type="text"
                      name="tagline"
                      value={siteFormData.branding.tagline}
                      onChange={handleBrandingTextChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="Global Trade Solutions"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Name & Tagline"
                  )}
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-10">
                {/* Logo */}
                <div className="rounded-xl border-2 border-gray-200 p-6 min-w-0">
                  <label className="block text-sm font-bold text-gray-800 mb-4">
                    Logo
                  </label>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-28 h-20 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {siteFormData.branding.logo.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={siteFormData.branding.logo.url}
                          alt="Logo preview"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-gray-300" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 font-medium break-words">
                      Recommended: transparent PNG/SVG, around 150×48px.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md">
                    {logoUploading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Logo
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={logoUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        handleBrandingAssetUpload("logo", file);
                      }}
                    />
                  </label>
                </div>

                {/* Favicon */}
                <div className="rounded-xl border-2 border-gray-200 p-6 min-w-0">
                  <label className="block text-sm font-bold text-gray-800 mb-4">
                    Favicon
                  </label>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {siteFormData.branding.favicon.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={siteFormData.branding.favicon.url}
                          alt="Favicon preview"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <ImageIcon className="w-7 h-7 text-gray-300" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 font-medium break-words">
                      Recommended: square PNG/ICO, 32×32px or 64×64px.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md">
                    {faviconUploading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Favicon
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*,.ico"
                      className="hidden"
                      disabled={faviconUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        handleBrandingAssetUpload("favicon", file);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Home Slider Tab - Admin Only (Staged / Save-on-click) */}
          {activeTab === "home-slider" && role === "admin" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                    Home Page Slider
                  </h2>
                  <p className="text-gray-600 mt-2">
                    Stage new images, remove or reorder them, then click{" "}
                    <span className="font-semibold text-teal-700">
                      Save Slides
                    </span>{" "}
                    to apply changes to the live site.
                  </p>
                  <p className="text-sm text-gray-400 font-medium">
                    (Tip: Use images around 465 × 644px for the best fit.)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {slidesDirty && (
                    <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg whitespace-nowrap">
                      Unsaved changes
                    </span>
                  )}
                  <label className="inline-flex items-center gap-2 cursor-pointer bg-white border-2 border-teal-600 text-teal-700 hover:bg-teal-50 font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    Add Slides
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={savingSlides}
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        e.target.value = "";
                        handleAddSlide(files);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handleSaveSlides}
                    disabled={!slidesDirty || savingSlides}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-2.5 px-6 rounded-xl transition-all duration-300 shadow-md disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {savingSlides ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Save Slides
                      </>
                    )}
                  </button>
                </div>
              </div>

              {draftSlides.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                  <Images className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">
                    No custom slides yet. Click{" "}
                    <span className="font-semibold">Add Slides</span> to upload
                    images, then click{" "}
                    <span className="font-semibold">Save Slides</span> to apply.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {draftSlides.map((slide, index) => (
                    <div
                      key={slide.publicId || index}
                      className="flex items-center gap-4 rounded-xl border-2 border-gray-200 p-4 min-w-0"
                    >
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div className="w-24 sm:w-40 h-16 sm:h-24 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.url}
                          alt={`Slide ${index + 1}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      {slide.isNew && (
                        <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded flex-shrink-0">
                          NEW
                        </span>
                      )}
                      <div className="flex-1 min-w-0" />
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, -1)}
                          disabled={savingSlides || index === 0}
                          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, 1)}
                          disabled={
                            savingSlides || index === draftSlides.length - 1
                          }
                          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(slide.publicId)}
                          disabled={savingSlides}
                          className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label="Delete slide"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Website Contact Tab - Admin Only */}
          {activeTab === "site-settings" && role === "admin" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                  Website Contact Settings
                </h2>
                <p className="text-gray-600 mt-2">
                  Control the WhatsApp details shown in the footer and the
                  floating contact button.
                </p>
              </div>

              <form onSubmit={handleSubmitSiteSettings} className="space-y-7">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Footer WhatsApp Display
                    </label>
                    <input
                      type="text"
                      name="footerWhatsAppDisplay"
                      value={siteFormData.contact.footerWhatsAppDisplay}
                      onChange={handleSiteContactChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="+1 808-301-5788"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Footer WhatsApp Number
                    </label>
                    <input
                      type="text"
                      name="footerWhatsAppNumber"
                      value={siteFormData.contact.footerWhatsAppNumber}
                      onChange={handleSiteContactChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="18083015788"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Floating WhatsApp Display
                    </label>
                    <input
                      type="text"
                      name="floatingWhatsAppDisplay"
                      value={siteFormData.contact.floatingWhatsAppDisplay}
                      onChange={handleSiteContactChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="+1 (808) 301-5788"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-gray-800">
                      Floating WhatsApp Number
                    </label>
                    <input
                      type="text"
                      name="floatingWhatsAppNumber"
                      value={siteFormData.contact.floatingWhatsAppNumber}
                      onChange={handleSiteContactChange}
                      className="w-full px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200 transition-all duration-300 bg-white hover:border-teal-300 text-gray-800 font-medium placeholder-gray-400"
                      placeholder="18083015788"
                    />
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200">
                  <p className="text-sm font-bold text-blue-900 mb-2">
                    Preview
                  </p>
                  <p className="text-sm text-blue-800 font-medium break-words">
                    Footer:{" "}
                    {siteFormData.contact.footerWhatsAppDisplay || "Not set"}
                  </p>
                  <p className="text-sm text-blue-800 font-medium break-words">
                    Floating:{" "}
                    {siteFormData.contact.floatingWhatsAppDisplay || "Not set"}
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 mt-10 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Website Contact"
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Offer Banner Tab - Admin Only */}
          {activeTab === "offer-banner" && role === "admin" && (
            <div className="p-6 sm:p-10 min-w-0">
              <div className="mb-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 break-words">
                  Offer Banner
                </h2>
                <p className="text-gray-600 mt-2">
                  Manage banner slides (each with its own display time and
                  countdown) and the global master switches.
                </p>
              </div>

              {/* Master toggles */}
              <form
                onSubmit={handleSaveOfferBannerSettings}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={offerBannerForm.enabled}
                      onChange={(e) => {
                        setOfferBannerDirty(true);
                        setOfferBannerForm((p) => ({
                          ...p,
                          enabled: e.target.checked,
                        }));
                      }}
                      className="w-5 h-5 accent-teal-600"
                    />
                    <span className="text-sm font-bold text-gray-800">
                      Show banner on site
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={offerBannerForm.countdownEnabled}
                      onChange={(e) => {
                        setOfferBannerDirty(true);
                        setOfferBannerForm((p) => ({
                          ...p,
                          countdownEnabled: e.target.checked,
                        }));
                      }}
                      className="w-5 h-5 accent-teal-600"
                    />
                    <span className="text-sm font-bold text-gray-800">
                      Show countdown timer
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Countdown Target Date (global fallback)
                  </label>
                  <input
                    type="date"
                    value={offerBannerForm.countdownTargetDate}
                    onChange={(e) => {
                      setOfferBannerDirty(true);
                      setOfferBannerForm((p) => ({
                        ...p,
                        countdownTargetDate: e.target.value,
                      }));
                    }}
                    className="w-full md:w-72 px-5 py-3.5 border-2 border-gray-300 rounded-xl focus:outline-none focus:border-teal-500"
                  />
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    Used when a slide has no per-slide countdown date.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {offerBannerDirty && (
                    <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg whitespace-nowrap">
                      Unsaved changes
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={savingOfferBanner}
                    className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg whitespace-nowrap"
                  >
                    {savingOfferBanner ? "Saving..." : "Save Banner Settings"}
                  </button>
                </div>
              </form>

              {/* Slides manager */}
              <div className="mt-12">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <h3 className="text-xl font-bold text-gray-800">
                    Banner Slides
                  </h3>
                  <div className="flex flex-wrap items-center gap-3">
                    {offerSlidesDirty && (
                      <span className="text-sm font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg whitespace-nowrap">
                        Unsaved changes
                      </span>
                    )}
                    <label className="inline-flex items-center gap-2 cursor-pointer bg-white border-2 border-teal-600 text-teal-700 hover:bg-teal-50 font-bold py-2.5 px-5 rounded-xl shadow-md whitespace-nowrap">
                      <Upload className="w-4 h-4" /> Add Slides
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        disabled={savingOfferSlides}
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          e.target.value = "";
                          handleAddOfferSlides(files, 5000);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleSaveOfferSlides}
                      disabled={!offerSlidesDirty || savingOfferSlides}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-2.5 px-6 rounded-xl shadow-md disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {savingOfferSlides ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" /> Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" /> Save Slides
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {draftOfferSlides.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-10 text-center text-gray-600">
                    No offer slides yet. Add some, then click Save Slides.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {draftOfferSlides.map((slide, index) => (
                      <div
                        key={slide.publicId || index}
                        className="flex flex-wrap md:flex-nowrap items-center gap-4 rounded-xl border-2 border-gray-200 p-4 min-w-0"
                      >
                        <span className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center flex-shrink-0">
                          {index + 1}
                        </span>
                        <div className="w-24 sm:w-40 h-16 sm:h-24 rounded-lg border bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={slide.url}
                            alt={`Offer ${index + 1}`}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        {slide.isNew && (
                          <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded flex-shrink-0">
                            NEW
                          </span>
                        )}

                        {/* Duration */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <label className="text-xs font-bold text-gray-600">
                            Show for
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={Math.round(
                              (slide.durationMs || 5000) / 1000,
                            )}
                            onChange={(e) =>
                              handleOfferDurationChange(
                                slide.publicId,
                                e.target.value,
                              )
                            }
                            className="w-20 px-2 py-1.5 border-2 border-gray-300 rounded-lg text-sm"
                          />
                          <span className="text-xs text-gray-500">sec</span>
                        </div>

                        {/* Per-slide countdown */}
                        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-gray-600">
                            <input
                              type="checkbox"
                              checked={slide.countdownEnabled !== false}
                              onChange={(e) =>
                                handleOfferSlideCountdownEnabledChange(
                                  slide.publicId,
                                  e.target.checked,
                                )
                              }
                              className="w-4 h-4 accent-teal-600"
                            />
                            Countdown
                          </label>
                          <input
                            type="date"
                            min={todayIso}
                            value={slide.countdownTargetDate || ""}
                            onChange={(e) =>
                              handleOfferCountdownChange(
                                slide.publicId,
                                e.target.value,
                              )
                            }
                            disabled={slide.countdownEnabled === false}
                            className="px-2 py-1.5 border-2 border-gray-300 rounded-lg text-sm disabled:bg-gray-100 disabled:text-gray-400"
                          />
                        </div>

                        <div className="flex-1 min-w-0" />
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveOfferSlide(index, -1)}
                            disabled={savingOfferSlides || index === 0}
                            className="p-2 border rounded-lg disabled:opacity-40"
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveOfferSlide(index, 1)}
                            disabled={
                              savingOfferSlides ||
                              index === draftOfferSlides.length - 1
                            }
                            className="p-2 border rounded-lg disabled:opacity-40"
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteOfferSlide(slide.publicId)
                            }
                            disabled={savingOfferSlides}
                            className="p-2 border border-rose-200 text-rose-600 rounded-lg disabled:opacity-40"
                            aria-label="Delete slide"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Account Information Card */}
        <div className="mt-10 bg-white rounded-xl shadow-xl border border-gray-100 p-6 sm:p-10 min-w-0">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-8 break-words">
            Account Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-teal-50 via-teal-100 to-cyan-50 p-8 rounded-xl border-2 border-teal-300 shadow-lg hover:shadow-xl transition-all min-w-0">
              <p className="text-sm text-teal-700 font-bold uppercase tracking-wider mb-2">
                Account Type
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-teal-700 capitalize break-words">
                {isAdminEditingCustomer
                  ? "Customer (Admin Edit)"
                  : normalizeRole(profileView?.role) || "Customer"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-50 p-8 rounded-xl border-2 border-blue-300 shadow-lg hover:shadow-xl transition-all min-w-0">
              <p className="text-sm text-blue-700 font-bold uppercase tracking-wider mb-2">
                Sign-in Method
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-700 capitalize break-words">
                {profileView?.provider === "google" ? "Google" : "Email"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-pink-50 p-8 rounded-xl border-2 border-purple-300 shadow-lg hover:shadow-xl transition-all min-w-0">
              <p className="text-sm text-purple-700 font-bold uppercase tracking-wider mb-2">
                Account Created
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-700 break-words">
                {profileView?.createdAt
                  ? new Date(profileView.createdAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 p-8 rounded-xl border-2 border-orange-300 shadow-lg hover:shadow-xl transition-all min-w-0">
              <p className="text-sm text-orange-700 font-bold uppercase tracking-wider mb-2">
                Last Updated
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-700 break-words">
                {profileView?.updatedAt
                  ? new Date(profileView.updatedAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}