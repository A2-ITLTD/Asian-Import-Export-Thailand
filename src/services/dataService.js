


// /**
//  * Centralized Data Service
//  * Provides direct catalog access from MongoDB APIs (no client cache)
//  */

// import config, { absolutizeAssetUrls } from "@/config/site";
// import { getSiteSettings } from "@/services/siteSettingsService";

// // Categories change rarely, so keep them in a short-lived in-memory cache to
// // avoid re-fetching the full tree on every navigation.
// const CATEGORIES_TTL_MS = 5 * 60 * 1000;

// class DataService {
//   constructor() {
//     this.baseUrl = config.email.backendUrl;
//     if (
//       !this.baseUrl &&
//       typeof window !== "undefined" &&
//       window.location?.origin
//     ) {
//       this.baseUrl = window.location.origin.replace(/\/+$/, "");
//     }
//     this._categoriesCache = null; // { data, expiry }
//     this._categoriesInflight = null; // dedupe concurrent requests
//   }

//   async getCategories() {
//     const now = Date.now();
//     if (this._categoriesCache && this._categoriesCache.expiry > now) {
//       return this._categoriesCache.data;
//     }
//     if (this._categoriesInflight) {
//       return this._categoriesInflight;
//     }

//     this._categoriesInflight = (async () => {
//       try {
//         const response = await fetch(
//           `${this.baseUrl}/api/categories?all=true&isActive=true`,
//           {
//             cache: "no-store",
//           },
//         );

//         if (!response.ok) {
//           throw new Error(`Categories request failed: ${response.status}`);
//         }

//         const payload = await response.json();
//         const categories = absolutizeAssetUrls(
//           Array.isArray(payload?.categories) ? payload.categories : [],
//         );
//         this._categoriesCache = {
//           data: categories,
//           expiry: Date.now() + CATEGORIES_TTL_MS,
//         };
//         return categories;
//       } finally {
//         this._categoriesInflight = null;
//       }
//     })();

//     return this._categoriesInflight;
//   }

//   async getSiteSettings() {
//     return getSiteSettings();
//   }

//   buildQueryString(filters = {}) {
//     const params = new URLSearchParams();
//     Object.entries(filters).forEach(([key, value]) => {
//       if (value !== undefined && value !== null && value !== "") {
//         params.append(key, String(value));
//       }
//     });
//     return params.toString();
//   }

//   async fetchProducts(filters = {}) {
//     const query = this.buildQueryString(filters);
//     const response = await fetch(
//       `${this.baseUrl}/api/categories/public/products${query ? `?${query}` : ""}`,
//       { cache: "no-store" },
//     );

//     if (!response.ok) {
//       throw new Error(`Products request failed: ${response.status}`);
//     }

//     const payload = await response.json();
//     return {
//       products: absolutizeAssetUrls(Array.isArray(payload?.products) ? payload.products : []),
//       pagination: payload?.pagination || {
//         page: Number(filters.page || 1),
//         limit: Number(filters.limit || 24),
//         total: 0,
//         totalPages: 1,
//         hasNextPage: false,
//         hasPrevPage: false,
//       },
//       filters: payload?.filters || { brands: [], patterns: [] },
//     };
//   }

//   async getAllProducts(filters = {}) {
//     const data = await this.fetchProducts(filters);
//     return data.products;
//   }

//   async getProductById(productId) {
//     if (!productId) return null;
//     const response = await fetch(
//       `${this.baseUrl}/api/categories/public/products/${encodeURIComponent(String(productId))}`,
//       { cache: "no-store" },
//     );
//     if (!response.ok) {
//       return null;
//     }
//     const payload = await response.json();
//     return payload?.product ? absolutizeAssetUrls(payload.product) : null;
//   }

//   async getProductsByCategory(categoryName, filters = {}) {
//     const data = await this.fetchProducts({
//       category: categoryName,
//       ...filters,
//     });
//     return data;
//   }

//   async getProductsBySubcategory(categoryName, subcategoryName, filters = {}) {
//     return this.fetchProducts({
//       category: categoryName,
//       subcategory: subcategoryName,
//       ...filters,
//     });
//   }

//   async searchProducts(query, filters = {}) {
//     if (!query || !String(query).trim()) return [];
//     const data = await this.fetchProducts({ search: query.trim(), ...filters });
//     return data.products;
//   }

//   async getCategoryByName(categoryName) {
//     const categories = await this.getCategories();
//     return (
//       categories.find(
//         (cat) =>
//           String(cat?.name || "").toLowerCase() ===
//           String(categoryName || "").toLowerCase(),
//       ) || null
//     );
//   }

//   async getSubcategoryByName(categoryName, subcategoryName) {
//     const category = await this.getCategoryByName(categoryName);
//     if (!category) return null;

//     return (
//       category.subcategories?.find(
//         (sub) =>
//           String(sub?.name || "").toLowerCase() ===
//           String(subcategoryName || "").toLowerCase(),
//       ) || null
//     );
//   }

//   clearCache() {
//     this._categoriesCache = null;
//     this._categoriesInflight = null;
//   }

//   async preload() {
//     return null;
//   }
// }

// // Create singleton instance
// const dataService = new DataService();

// // Export singleton
// export default dataService;

// // Also export the class for testing
// export { DataService };







/**
 * Centralized Data Service
 * Provides direct catalog access from MongoDB APIs (no client cache)
 */

import config, { absolutizeAssetUrls } from "@/config/site";
import { getSiteSettings } from "@/services/siteSettingsService";

// Categories change rarely, so keep them in a short-lived in-memory cache to
// avoid re-fetching the full tree on every navigation.
const CATEGORIES_TTL_MS = 5 * 60 * 1000;

class DataService {
  constructor() {
    this.baseUrl = config.email.backendUrl;
    if (
      !this.baseUrl &&
      typeof window !== "undefined" &&
      window.location?.origin
    ) {
      this.baseUrl = window.location.origin.replace(/\/+$/, "");
    }
    this._categoriesCache = null; // { data, expiry }
    this._categoriesInflight = null; // dedupe concurrent requests
  }

  // Reads whatever auth token your app stores. Adjust the storage key
  // if your admin token lives under a different name.
  _getAuthHeaders() {
    if (typeof window === "undefined") return {};
    const token =
      window.localStorage.getItem("adminToken") ||
      window.localStorage.getItem("token") ||
      window.localStorage.getItem("authToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getCategories() {
    const now = Date.now();
    if (this._categoriesCache && this._categoriesCache.expiry > now) {
      return this._categoriesCache.data;
    }
    if (this._categoriesInflight) {
      return this._categoriesInflight;
    }

    this._categoriesInflight = (async () => {
      try {
        const response = await fetch(
          `${this.baseUrl}/api/categories?all=true&isActive=true`,
          {
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(`Categories request failed: ${response.status}`);
        }

        const payload = await response.json();
        const categories = absolutizeAssetUrls(
          Array.isArray(payload?.categories) ? payload.categories : [],
        );
        this._categoriesCache = {
          data: categories,
          expiry: Date.now() + CATEGORIES_TTL_MS,
        };
        return categories;
      } finally {
        this._categoriesInflight = null;
      }
    })();

    return this._categoriesInflight;
  }

  async getSiteSettings() {
    return getSiteSettings();
  }

  buildQueryString(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, String(value));
      }
    });
    return params.toString();
  }

  async fetchProducts(filters = {}) {
    const query = this.buildQueryString(filters);
    const response = await fetch(
      `${this.baseUrl}/api/categories/public/products${query ? `?${query}` : ""}`,
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error(`Products request failed: ${response.status}`);
    }

    const payload = await response.json();
    return {
      products: absolutizeAssetUrls(
        Array.isArray(payload?.products) ? payload.products : [],
      ),
      pagination: payload?.pagination || {
        page: Number(filters.page || 1),
        limit: Number(filters.limit || 24),
        total: 0,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      },
      filters: payload?.filters || { brands: [], patterns: [] },
    };
  }

  async getAllProducts(filters = {}) {
    const data = await this.fetchProducts(filters);
    return data.products;
  }

  async getProductById(productId) {
    if (!productId) return null;
    const response = await fetch(
      `${this.baseUrl}/api/categories/public/products/${encodeURIComponent(String(productId))}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    return payload?.product ? absolutizeAssetUrls(payload.product) : null;
  }

  async getProductsByCategory(categoryName, filters = {}) {
    const data = await this.fetchProducts({
      category: categoryName,
      ...filters,
    });
    return data;
  }

  async getProductsBySubcategory(categoryName, subcategoryName, filters = {}) {
    return this.fetchProducts({
      category: categoryName,
      subcategory: subcategoryName,
      ...filters,
    });
  }

  async searchProducts(query, filters = {}) {
    if (!query || !String(query).trim()) return [];
    const data = await this.fetchProducts({ search: query.trim(), ...filters });
    return data.products;
  }

  async getCategoryByName(categoryName) {
    const categories = await this.getCategories();
    return (
      categories.find(
        (cat) =>
          String(cat?.name || "").toLowerCase() ===
          String(categoryName || "").toLowerCase(),
      ) || null
    );
  }

  async getSubcategoryByName(categoryName, subcategoryName) {
    const category = await this.getCategoryByName(categoryName);
    if (!category) return null;

    return (
      category.subcategories?.find(
        (sub) =>
          String(sub?.name || "").toLowerCase() ===
          String(subcategoryName || "").toLowerCase(),
      ) || null
    );
  }

  /* ------------------------- Truck Tire Brands ------------------------- */

  // Pass { all: true } from the dashboard to include inactive brands.
  // Called with no args from the storefront banner (active brands only).
  async getTruckTireBrands({ all = false } = {}) {
    const query = all ? "?all=true" : "";
    const response = await fetch(
      `${this.baseUrl}/api/truck-tire-brands${query}`,
      { cache: "no-store" },
    );
    if (!response.ok) {
      throw new Error(`Truck tire brands request failed: ${response.status}`);
    }
    const payload = await response.json();
    return absolutizeAssetUrls(Array.isArray(payload) ? payload : []);
  }

  async createTruckTireBrand(payload) {
    const response = await fetch(`${this.baseUrl}/api/truck-tire-brands`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Failed to create brand");
    return absolutizeAssetUrls(data);
  }

  async updateTruckTireBrand(id, payload) {
    const response = await fetch(
      `${this.baseUrl}/api/truck-tire-brands/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Failed to update brand");
    return absolutizeAssetUrls(data);
  }

  // Admin-only on the backend. Requires a valid Bearer token.
  async deleteTruckTireBrand(id) {
    const response = await fetch(
      `${this.baseUrl}/api/truck-tire-brands/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Failed to delete brand");
    return data;
  }
  async uploadImage(file) {
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch(`${this.baseUrl}/api/uploads/image`, {
      method: "POST",
      body: formData,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Image upload failed");
    return data;
  }

  clearCache() {
    this._categoriesCache = null;
    this._categoriesInflight = null;
  }

  async preload() {
    return null;
  }
}

// Create singleton instance
const dataService = new DataService();

// Export singleton
export default dataService;

// Also export the class for testing
export { DataService };