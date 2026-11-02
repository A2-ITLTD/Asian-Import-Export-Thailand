"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Loader2, Plus, MinusCircle, AlertCircle } from "lucide-react";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import { fetchProducts, setProductRecentPurchase } from "@/services/catalogService";
import toast from "react-hot-toast";

const useDebouncedValue = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

export default function RecentPurchaseDashboardPage() {
  const { userProfile } = useAuth();
  const role = normalizeRole(userProfile?.role);
  const isStaff = ["admin", "moderator"].includes(role);

  const [selectedProducts, setSelectedProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loadingSelected, setLoadingSelected] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [savingIds, setSavingIds] = useState([]);

  const debouncedSearch = useDebouncedValue(search, 300);

  const selectedIds = useMemo(
    () => new Set((selectedProducts || []).map((product) => String(product.id))),
    [selectedProducts]
  );

  const loadSelectedProducts = async () => {
    try {
      setLoadingSelected(true);
      const result = await fetchProducts({ isRecentPurchase: true, limit: 50, page: 1, sort: "newest" });
      setSelectedProducts(result.products || []);
    } catch (error) {
      console.error("Unable to load recent purchase products", error);
      toast.error("Could not load recent purchase list");
    } finally {
      setLoadingSelected(false);
    }
  };

  const loadSearchResults = async (query) => {
    if (!query || String(query).trim().length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setLoadingSearch(true);
      const result = await fetchProducts({ search: String(query).trim(), limit: 20, page: 1, sort: "newest" });
      setSearchResults(result.products || []);
    } catch (error) {
      console.error("Search failed", error);
      toast.error("Search failed. Please try again.");
    } finally {
      setLoadingSearch(false);
    }
  };

  useEffect(() => {
    if (!isStaff) return;
    loadSelectedProducts();
  }, [isStaff]);

  useEffect(() => {
    loadSearchResults(debouncedSearch);
  }, [debouncedSearch]);

  const handleToggleRecentPurchase = async (product, enable) => {
    const productId = product.id;
    if (!productId) return;

    setSavingIds((prev) => [...prev, productId]);
    try {
      await setProductRecentPurchase(productId, enable);
      await loadSelectedProducts();
      if (debouncedSearch) {
        await loadSearchResults(debouncedSearch);
      }
      toast.success(enable ? "Added to recent purchase" : "Removed from recent purchase");
    } catch (error) {
      console.error("Failed to update recent purchase", error);
      toast.error("Could not update product selection");
    } finally {
      setSavingIds((prev) => prev.filter((id) => id !== productId));
    }
  };

  if (!isStaff) {
    return (
      <DashboardLayout>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Access denied</h1>
          <p className="mt-3 text-gray-600">Staff access is required to manage recent purchase notifications.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Recent Purchase Management</h1>
              <p className="mt-2 text-gray-600 max-w-2xl">
                Select the products that should appear in the storefront recent purchase notification.
              </p>
            </div>
          </div>
        </div>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Current recent purchase items</h2>
              <p className="mt-1 text-sm text-gray-500">
                These products are currently selected for the notification popup.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700">
              <Plus className="h-4 w-4" /> {selectedProducts.length} selected
            </div>
          </div>

          <div className="mt-6">
            {loadingSelected ? (
              <div className="flex items-center justify-center py-16 text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : selectedProducts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                <AlertCircle className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                <p className="text-sm">No products are currently marked for recent purchase.</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {selectedProducts.map((product) => (
                  <div key={product.id} className="overflow-hidden rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start gap-4">
                      <img
                        src={product.image?.url || product.image || "/placeholder-image.png"}
                        alt={product.name}
                        className="h-20 w-20 rounded-2xl object-contain bg-slate-50"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{product.name}</h3>
                        <p className="mt-2 text-sm text-gray-500 line-clamp-2">{product.brand || product.categoryName || "No brand"}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                          <span>{product.offerPrice || product.price || "No price"}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-1">Selected</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={savingIds.includes(product.id)}
                      onClick={() => handleToggleRecentPurchase(product, false)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <MinusCircle className="h-4 w-4" /> Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Search existing products</h2>
              <p className="mt-1 text-sm text-gray-500">
                Search your catalog and add or remove products from the recent purchase set.
              </p>
            </div>
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products by name, brand or category"
                className="w-full rounded-2xl border border-gray-200 bg-white px-11 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500"
              />
            </div>
          </div>

          <div className="mt-6">
            {debouncedSearch ? (
              loadingSearch ? (
                <div className="flex items-center justify-center py-10 text-slate-500">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : searchResults.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                  <p className="text-sm">No matching products found. Try a different query.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {searchResults.map((product) => {
                    const isSelected = selectedIds.has(String(product.id));
                    return (
                      <div key={product.id} className="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                          <img
                            src={product.image?.url || product.image || "/placeholder-image.png"}
                            alt={product.name}
                            className="h-16 w-16 rounded-2xl object-contain bg-slate-50"
                          />
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{product.name}</h3>
                            <p className="mt-1 text-sm text-gray-500 line-clamp-1">{product.brand || product.categoryName || "No brand"}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={savingIds.includes(product.id)}
                          onClick={() => handleToggleRecentPurchase(product, !isSelected)}
                          className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                            isSelected
                              ? "border border-red-100 bg-red-50 text-red-700 hover:bg-red-100"
                              : "border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100"
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                          {isSelected ? <MinusCircle className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          {isSelected ? "Remove" : "Add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
                <p className="text-sm">Type at least two characters to search your product catalog.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
