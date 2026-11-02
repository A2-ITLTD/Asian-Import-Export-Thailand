"use client";

import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import { useRouter, useSearchParams } from "next/navigation";
import { getUserByUid, updateUser } from "@/services/userService";
import {
  updateSiteSettings,
  uploadBrandingAsset,
  addHomeSlide,
  deleteHomeSlide,
  reorderHomeSlides,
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
  const [slideUploading, setSlideUploading] = useState(false);
  const [slideBusy, setSlideBusy] = useState(false);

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
    if (role === "admin" && siteSettings) {
      setSiteFormData(mapSiteSettingsToFormData(siteSettings));
    }
  }, [role, siteSettings]);

  const showToast = (type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const closeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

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
      const result = await updateSiteSettings(siteFormData);
      if (result.success) {
        setSiteFormData(mapSiteSettingsToFormData(result.settings || siteFormData));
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

  const applySlideResult = (result, successMessage, failMessage) => {
    if (result.success) {
      setSiteFormData(mapSiteSettingsToFormData(result.settings));
      if (typeof refreshData === "function") {
        refreshData();
      }
      showToast("success", successMessage);
    } else {
      showToast("error", result.message || failMessage);
    }
  };

  const handleAddSlide = async (file) => {
    if (!file) return;
    setSlideUploading(true);
    try {
      const result = await addHomeSlide(file);
      applySlideResult(result, "Slide added successfully!", "Failed to add slide");
    } catch (error) {
      console.error("Add slide error:", error);
      showToast("error", "An error occurred while adding the slide");
    } finally {
      setSlideUploading(false);
    }
  };

  const handleDeleteSlide = async (publicId) => {
    if (!publicId) return;
    setSlideBusy(true);
    try {
      const result = await deleteHomeSlide(publicId);
      applySlideResult(
        result,
        "Slide removed successfully!",
        "Failed to remove slide",
      );
    } catch (error) {
      console.error("Delete slide error:", error);
      showToast("error", "An error occurred while removing the slide");
    } finally {
      setSlideBusy(false);
    }
  };

  const handleMoveSlide = async (index, direction) => {
    const slides = [...(siteFormData.homeSlides || [])];
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;

    [slides[index], slides[target]] = [slides[target], slides[index]];
    // Optimistic UI update, then persist the new order.
    setSiteFormData((prev) => ({ ...prev, homeSlides: slides }));

    setSlideBusy(true);
    try {
      const publicIds = slides.map((slide) => slide.publicId);
      const result = await reorderHomeSlides(publicIds);
      applySlideResult(
        result,
        "Slide order updated!",
        "Failed to reorder slides",
      );
    } catch (error) {
      console.error("Reorder slides error:", error);
      showToast("error", "An error occurred while reordering slides");
    } finally {
      setSlideBusy(false);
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

    // Validation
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

      // Re-authenticate user with current password
      await signInWithEmailAndPassword(
        auth,
        user.email,
        passwordData.currentPassword,
      );

      // Update password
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
      const result = await updateSiteSettings(siteFormData);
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
    { id: "address", label: "Address", icon: MapPin },
    ...(role === "admin"
      ? [
          { id: "branding", label: "Branding", icon: Palette },
          { id: "home-slider", label: "Home Slider", icon: Images },
          { id: "site-settings", label: "Website Contact", icon: FaWhatsapp },
        ]
      : []),
    ...(!isAdminEditingCustomer && isGoogleLogin === false
      ? [{ id: "password", label: "Password", icon: Lock }]
      : []),
  ];

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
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
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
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

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-xl shadow-lg p-1.5 border border-gray-100">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg scale-105"
                    : "text-gray-700 hover:bg-gray-100 hover:text-teal-600"
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-xl border border-gray-100">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div className="p-10">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">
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
            <div className="p-10">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">
                  Delivery Address
                </h2>
                <p className="text-gray-600 mt-2">
                  Add or update your delivery address
                </p>
              </div>
              <form onSubmit={handleSubmitProfile} className="space-y-7">
                {/* Street Address */}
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

                {/* Grid: City and State */}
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

                {/* Grid: Postal Code and Country */}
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

                {/* Address Preview */}
                {(formData.address.street ||
                  formData.address.city ||
                  formData.address.state ||
                  formData.address.postalCode ||
                  formData.address.country) && (
                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 p-6 rounded-xl border-2 border-teal-200 mt-8">
                    <p className="text-sm font-bold text-teal-800 mb-3 flex items-center gap-2">
                      <MapPin className="w-5 h-5" /> Address Preview:
                    </p>
                    <p className="text-gray-700 font-medium leading-relaxed text-lg">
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
                    </p>
                  </div>
                )}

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
              <div className="p-10">
                <div className="mb-8">
                  <h2 className="text-3xl font-bold text-gray-800">
                    Change Password
                  </h2>
                  <p className="text-gray-600 mt-2">
                    Keep your account secure by using a strong password
                  </p>
                </div>

                <form onSubmit={handleSubmitPassword} className="space-y-7">
                  {/* Grid: Current Password and New Password */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                    {/* Current Password */}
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

                    {/* New Password */}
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

                  {/* Confirm Password */}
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

                  {/* Password Requirements */}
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

                  {/* Submit Button */}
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
            <div className="p-10">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">
                  Site Branding
                </h2>
                <p className="text-gray-600 mt-2">
                  Control the site name, logo, and favicon. Changes apply across
                  the entire website and dashboard.
                </p>
              </div>

              <form onSubmit={handleSubmitBranding} className="space-y-7">
                {/* Site Name + Tagline */}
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

              {/* Logo + Favicon upload */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-10">
                {/* Logo */}
                <div className="rounded-xl border-2 border-gray-200 p-6">
                  <label className="block text-sm font-bold text-gray-800 mb-4">
                    Logo
                  </label>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-28 h-20 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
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
                    <p className="text-xs text-gray-500 font-medium">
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
                <div className="rounded-xl border-2 border-gray-200 p-6">
                  <label className="block text-sm font-bold text-gray-800 mb-4">
                    Favicon
                  </label>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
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
                    <p className="text-xs text-gray-500 font-medium">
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

          {/* Home Slider Tab - Admin Only */}
          {activeTab === "home-slider" && role === "admin" && (
            <div className="p-10">
              <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">
                    Home Page Slider
                  </h2>
                  <p className="text-gray-600 mt-2">
                    Manage the sliding banner images shown on the home page. Add,
                    remove, or reorder images.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all duration-300 shadow-md whitespace-nowrap">
                  {slideUploading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Add Slide
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={slideUploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      handleAddSlide(file);
                    }}
                  />
                </label>
              </div>

              {siteFormData.homeSlides.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                  <Images className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">
                    No custom slides yet. The default slider images are shown on
                    the site until you add your own.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {siteFormData.homeSlides.map((slide, index) => (
                    <div
                      key={slide.publicId || index}
                      className="flex items-center gap-4 rounded-xl border-2 border-gray-200 p-4"
                    >
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 text-teal-700 font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div className="w-40 h-24 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.url}
                          alt={`Slide ${index + 1}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex-1" />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, -1)}
                          disabled={slideBusy || index === 0}
                          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(index, 1)}
                          disabled={
                            slideBusy ||
                            index === siteFormData.homeSlides.length - 1
                          }
                          className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:text-teal-600 hover:border-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlide(slide.publicId)}
                          disabled={slideBusy}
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

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200 mt-8">
                <p className="text-sm font-bold text-blue-900 mb-2">Tip</p>
                <p className="text-sm text-blue-800 font-medium">
                  Use wide landscape images (around 1200×600px) for the best fit.
                  Slides auto-rotate every 5 seconds on the home page.
                </p>
              </div>
            </div>
          )}

          {/* Website Contact Tab - Admin Only */}
          {activeTab === "site-settings" && role === "admin" && (
            <div className="p-10">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-800">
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
                  <p className="text-sm text-blue-800 font-medium">
                    Footer:{" "}
                    {siteFormData.contact.footerWhatsAppDisplay || "Not set"}
                  </p>
                  <p className="text-sm text-blue-800 font-medium">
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
        </div>

        {/* Account Information Card */}
        <div className="mt-10 bg-white rounded-xl shadow-xl border border-gray-100 p-10">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">
            Account Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-teal-50 via-teal-100 to-cyan-50 p-8 rounded-xl border-2 border-teal-300 shadow-lg hover:shadow-xl transition-all">
              <p className="text-sm text-teal-700 font-bold uppercase tracking-wider mb-2">
                Account Type
              </p>
              <p className="text-3xl font-bold text-teal-700 capitalize">
                {isAdminEditingCustomer
                  ? "Customer (Admin Edit)"
                  : normalizeRole(profileView?.role) || "Customer"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-50 p-8 rounded-xl border-2 border-blue-300 shadow-lg hover:shadow-xl transition-all">
              <p className="text-sm text-blue-700 font-bold uppercase tracking-wider mb-2">
                Sign-in Method
              </p>
              <p className="text-3xl font-bold text-blue-700 capitalize">
                {profileView?.provider === "google" ? "Google" : "Email"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-purple-50 via-purple-100 to-pink-50 p-8 rounded-xl border-2 border-purple-300 shadow-lg hover:shadow-xl transition-all">
              <p className="text-sm text-purple-700 font-bold uppercase tracking-wider mb-2">
                Account Created
              </p>
              <p className="text-3xl font-bold text-purple-700">
                {profileView?.createdAt
                  ? new Date(profileView.createdAt).toLocaleDateString()
                  : "N/A"}
              </p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 p-8 rounded-xl border-2 border-orange-300 shadow-lg hover:shadow-xl transition-all">
              <p className="text-sm text-orange-700 font-bold uppercase tracking-wider mb-2">
                Last Updated
              </p>
              <p className="text-3xl font-bold text-orange-700">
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
