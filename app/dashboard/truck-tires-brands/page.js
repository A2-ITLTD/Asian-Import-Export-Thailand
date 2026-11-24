"use client";

import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import React, { useCallback, useEffect, useState } from "react";
import dataService from "@/services/dataService";
import { resolveAssetUrl } from "@/config/site";

/* ----------------------------- Form Component ----------------------------- */
function BrandForm({ initial, onSaved, onCancel }) {
  const [name, setName] = useState(initial?.name || "");
  const [displayOrder, setDisplayOrder] = useState(initial?.displayOrder ?? 0);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [imagePreview, setImagePreview] = useState(initial?.image || "");
  const [imageUrl, setImageUrl] = useState(initial?.image || "");
  const [imagePublicId, setImagePublicId] = useState(initial?.imagePublicId || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(initial?.id);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5MB or smaller.");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const localPreview = URL.createObjectURL(file);
      setImagePreview(localPreview);

      const result = await dataService.uploadImage(file);
      setImageUrl(result.url);
      setImagePublicId(result.publicId || "");
    } catch (err) {
      setError(err.message || "Image upload failed.");
      setImagePreview(initial?.image || "");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Brand name is required.");
    if (!imageUrl) return setError("Brand image is required.");

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        image: imageUrl,
        imagePublicId,
        displayOrder: Number(displayOrder) || 0,
        isActive,
      };

      if (isEdit) {
        await dataService.updateTruckTireBrand(initial.id, payload);
      } else {
        await dataService.createTruckTireBrand(payload);
      }

      onSaved?.();
    } catch (err) {
      setError(err.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow p-4 sm:p-6 space-y-4"
    >
      <h3 className="text-lg font-semibold text-teal-800">
        {isEdit ? "Edit Brand" : "Add New Brand"}
      </h3>

      {error && (
        <div className="bg-red-50 text-red-700 text-sm rounded p-2">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Brand Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bridgestone"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Display Order
          </label>
          <input
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Brand Image * (max 5MB)
        </label>
        <div className="flex items-start gap-4">
          <div className="w-40 h-24 border border-dashed border-gray-300 rounded-md overflow-hidden flex items-center justify-center bg-gray-50">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={
                  imagePreview.startsWith("blob:")
                    ? imagePreview
                    : resolveAssetUrl(imagePreview)
                }
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xs text-gray-400">No image</span>
            )}
          </div>
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-600 file:mr-3 file:px-3 file:py-2 file:rounded-md file:border-0 file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
              disabled={uploading || saving}
            />
            {uploading && (
              <p className="text-xs text-teal-600 mt-1">Uploading…</p>
            )}
            {imageUrl && !uploading && (
              <p className="text-xs text-green-600 mt-1">Image ready ✓</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 text-teal-600 rounded"
        />
        <label htmlFor="isActive" className="text-sm text-gray-700">
          Active (visible on storefront)
        </label>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm font-medium disabled:opacity-50"
        >
          {saving ? "Saving…" : isEdit ? "Update Brand" : "Create Brand"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

/* -------------------------------- Main Page ------------------------------- */
export default function TruckTiresBrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingBrand, setEditingBrand] = useState(null); // null | {id,...}
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadBrands = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
const data = await dataService.getTruckTireBrands({ all: true });      setBrands(data || []);
    } catch (err) {
      setError(err.message || "Failed to load brands.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const handleSaved = () => {
    setShowForm(false);
    setEditingBrand(null);
    loadBrands();
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setShowForm(true);
  };

  const handleDelete = async (brand) => {
    if (!brand?.id) return;
    const confirmed = window.confirm(
      `Delete brand "${brand.name}"? This will also delete its image from Cloudinary.`
    );
    if (!confirmed) return;

    setDeletingId(brand.id);
    try {
      await dataService.deleteTruckTireBrand(brand.id);
      setBrands((prev) => prev.filter((b) => b.id !== brand.id));
    } catch (err) {
      alert(err.message || "Delete failed.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-teal-800">
              Truck Tire Brands
            </h1>
            <p className="text-sm text-gray-500">
              Manage the brands shown in the Truck Tires banner.
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => {
                setEditingBrand(null);
                setShowForm(true);
              }}
              className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 text-sm font-medium"
            >
              + Add Brand
            </button>
          )}
        </div>

        {showForm && (
          <div className="mb-6">
            <BrandForm
              initial={
                editingBrand
                  ? {
                      id: editingBrand.id,
                      name: editingBrand.name,
                      image: editingBrand.image,
                      imagePublicId: editingBrand.imagePublicId,
                      displayOrder: editingBrand.displayOrder,
                      isActive: editingBrand.isActive,
                    }
                  : null
              }
              onSaved={handleSaved}
              onCancel={() => {
                setShowForm(false);
                setEditingBrand(null);
              }}
            />
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded p-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-gray-500">Loading brands…</div>
        ) : brands.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            No brands yet. Click “Add Brand” to create one.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {brands.map((brand) => (
              <div
                key={brand.id}
                className="bg-white rounded-lg shadow overflow-hidden flex flex-col"
              >
                <div className="h-32 bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolveAssetUrl(brand.image)}
                    alt={brand.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-teal-800">
                        {brand.name}
                      </h3>
                      {!brand.isActive && (
                        <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Order: {brand.displayOrder ?? 0}
                    </p>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => handleEdit(brand)}
                      className="flex-1 px-3 py-1.5 text-xs bg-teal-50 text-teal-700 rounded hover:bg-teal-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(brand)}
                      disabled={deletingId === brand.id}
                      className="flex-1 px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingId === brand.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}