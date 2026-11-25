"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useNavigate } from "@/lib/navigation";
import { useCart } from "@/context/CartContext";
import { ArrowUp, ShoppingCart, Eye } from "lucide-react";

// Helper function to parse price strings
const parsePrice = (priceStr) => {
  if (!priceStr) return 0;
  return parseFloat(priceStr.replace(/[^0-9.]/g, "")) || 0;
};

// Helper function to calculate discount percentage
const calculateDiscount = (originalPrice, offerPrice) => {
  const original = parsePrice(originalPrice);
  const offer = parsePrice(offerPrice);
  if (original <= 0 || offer <= 0) return 0;
  return Math.round(((original - offer) / original) * 100);
};

const ProductList = ({
  category,
  subcategory,
  selectedBrand,
  selectedTireType,
  sortBy = "",
  isHomePage = false,
  enableServerPagination = false,
  hasMore = false,
  onLoadMore = null,
  isLoadingMore = false,
}) => {
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Get category name from the category object
  const categoryName = category?.name || "General";

  // Filter products by selected brand and tire type
  let filteredProducts = subcategory.products || [];
  const shouldApplyClientFilterSort = !enableServerPagination;

  const normalizeFilterValue = (value) =>
    String(value || "").trim().toLowerCase();

  // Filter by brand
  if (shouldApplyClientFilterSort && selectedBrand) {
    const normalizedBrand = normalizeFilterValue(selectedBrand);
    filteredProducts = filteredProducts.filter((product) => {
      const productBrand = normalizeFilterValue(
        product.keyAttributes?.["Brand"] || product.brand
      );
      return productBrand === normalizedBrand;
    });
  }

  // Filter by tire type (for Truck Tires) - using Pattern attribute
  if (shouldApplyClientFilterSort && selectedTireType) {
    const normalizedType = normalizeFilterValue(selectedTireType);
    filteredProducts = filteredProducts.filter((product) =>
      normalizeFilterValue(product.keyAttributes?.["Pattern"]) === normalizedType
    );
  }

  // Sort products by price if sortBy is specified
  if (shouldApplyClientFilterSort && sortBy) {
    filteredProducts = [...filteredProducts].sort((a, b) => {
      // Get the effective price (offerPrice if available, otherwise regular price)
      const priceA = parsePrice(a.offerPrice || a.price);
      const priceB = parsePrice(b.offerPrice || b.price);

      if (sortBy === "price-low-high") {
        return priceA - priceB;
      } else if (sortBy === "price-high-low") {
        return priceB - priceA;
      }
      return 0;
    });
  }

  // Handle add to cart
  const handleAddToCart = (product) => {
    const priceStr = product.offerPrice || product.price || "0";
    const priceNum = parsePrice(priceStr);

    // Extract MOQ from product attributes with unit
    let moqValue = 50;
    let moqUnit = "units";
    if (product.keyAttributes && product.keyAttributes.MOQ) {
      const moqStr = product.keyAttributes.MOQ.toString().trim();
      // Match number and optional unit (e.g., "100 Tons", "50 tires", "10")
      const moqMatch = moqStr.match(/(\d+)\s*([a-zA-Z]+)?/);
      if (moqMatch) {
        moqValue = parseInt(moqMatch[1]);
        // If unit is present, use it; otherwise default to "units"
        moqUnit = moqMatch[2] || "units";
      }
    }

    addToCart({
      id: product.id,
      name: product.name,
      price: priceNum,
      offerPrice: product.offerPrice,
      quantity: 1,
      image: product.image,
      category: categoryName,
      moq: moqValue,
      moqUnit: moqUnit,
      pricingTiers: product.pricingTiers || [],
    });
  };

  // Determine how many products to show initially
  const initialProductsCount = isHomePage ? 3 : 12; // Show 3 on home, 12 on products page
  const displayedProducts = showAllProducts
    ? filteredProducts
    : filteredProducts.slice(0, initialProductsCount);

  // Helper function to convert name to URL slug
  const nameToSlug = (name) => {
    return String(name || "")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  };

  const handleSeeAllClick = () => {
    if (isHomePage) {
      // Navigate to products page with the category selected
      const slug = nameToSlug(categoryName);
      navigate(`/products/c/${slug}/`);
    } else {
      // Just expand the list on the products page
      setShowAllProducts(true);
    }
  };
  const handleShowLessClick = () => {
    setShowAllProducts(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-soft p-0.5 sm:p-3 md:p-6">
      {displayedProducts && displayedProducts.length > 0 ? (
        <div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
            {displayedProducts.map((product) => {
              // Get display image - show first image from images array on hover, otherwise main image
              const displayImage = hoveredProduct === product.id && product.images?.[0]
                ? product.images[0]
                : product.image;

              return (
              <div
                key={product.id}
                className="card-premium p-2 sm:p-3.5 flex flex-col relative group"
                onMouseEnter={() => setHoveredProduct(product.id)}
                onMouseLeave={() => setHoveredProduct(null)}
              >
                {/* Product Image */}
                <div className="h-32 sm:h-44 md:h-48 w-full bg-gradient-to-br from-gray-50 to-teal-50/40 rounded-xl mb-2 sm:mb-4 flex items-center justify-center overflow-hidden relative">
                  {/* Discount Badge */}
                  {product.offerPrice && product.price && calculateDiscount(product.price, product.offerPrice) > 0 && (() => {
                    const discount = calculateDiscount(product.price, product.offerPrice);
                    let badgeColor = '';
                    
                    if (discount <= 30) {
                      badgeColor = 'bg-blue-500 text-white';
                    }else if (discount <= 40) {
                      badgeColor = 'bg-orange-500 text-white';
                    } else if (discount <= 50) {
                      badgeColor = 'bg-red-500 text-white';
                    } else if (discount <= 80) {
                      badgeColor = 'bg-green-500 text-white';
                    } else {
                      badgeColor = 'bg-black-600 text-white';
                    }
                    
                    return (
                      <div className={`absolute top-2 left-2 ${badgeColor} px-2 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold shadow-md z-[1] ring-1 ring-white/40`}>
                        {discount}% OFF
                      </div>
                    );
                  })()}

                  {/* Hover Action Buttons - Slide from right in column */}
                  <div className="hidden md:flex absolute -right-16 top-1/2 -translate-y-1/2 group-hover:right-2 flex-col gap-2 transition-all duration-300 z-[2]">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-white/95 backdrop-blur hover:bg-teal-600 hover:text-white text-teal-600 p-2.5 rounded-full shadow-lg ring-1 ring-teal-100 transition-colors"
                      title="Add to Cart"
                    >
                      <ShoppingCart className="w-5 h-5" />
                    </button>
                    <Link
                      // href={`/product/${product.id}`}
                       href={`/product?id=${product.id}`}
                      className="bg-white/95 backdrop-blur hover:bg-teal-600 hover:text-white text-teal-600 p-2.5 rounded-full shadow-lg ring-1 ring-teal-100 transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </Link>
                  </div>

                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={product.name}
                      className="object-contain h-full w-full p-1.5 sm:p-3 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="text-gray-400 text-xs sm:text-sm">
                      No image available
                    </div>
                  )}
                </div>

                {/* Product Name */}
                <h3 className="font-semibold text-gray-800 group-hover:text-teal-700 transition-colors text-[12px] sm:text-sm md:text-lg mb-1 sm:mb-1.5 line-clamp-2 min-h-[3rem] sm:min-h-[2.7rem] sm:h-14 lg:h-16 leading-snug sm:leading-tight break-words">
                  {product.name || "Unnamed Product"}
                </h3>

                {/* Product Details */}
                <div className="mb-2 sm:mb-1 space-y-0.5 ">
                  {product.keyAttributes?.["MOQ"] && (
                    <p className="text-xs sm:text-sm text-gray-600">
                      <span className="font-medium">MOQ:</span>{" "}
                      {product.keyAttributes["MOQ"]}
                    </p>
                  )}

                  {/* Show size from pricingTiers or keyAttributes */}
                  {(() => {
                    // Check if pricingTiers has size information
                    if (
                      product.pricingTiers &&
                      product.pricingTiers.length > 0
                    ) {
                      const firstTier = product.pricingTiers[0];

                      // Check for minWeight/maxWeight
                      if (firstTier.minWeight && firstTier.maxWeight) {
                        return (
                          <p className="text-xs sm:text-sm text-gray-600">
                            <span className="font-medium">Size:</span>{" "}
                            {firstTier.minWeight}-{firstTier.maxWeight}gm
                          </p>
                        );
                      }

                      // Check for size property
                      if (firstTier.size) {
                        return (
                          <p className="text-xs sm:text-sm text-gray-600">
                            <span className="font-medium">Size:</span>{" "}
                            {firstTier.size}
                          </p>
                        );
                      }
                    }

                    // Fallback to keyAttributes Size
                    if (product.keyAttributes?.Size) {
                      return (
                        <p className="text-xs sm:text-sm text-gray-600">
                          <span className="font-medium">Size:</span>{" "}
                          {product.keyAttributes.Size}
                        </p>
                      );
                    }

                    return null;
                  })()}
                </div>

                {/* Pricing Information */}
                <div className="mt-auto">
                  {product.offerPrice && product.price ? (
                    <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2 mb-2 sm:mb-1.5">
                      <span className="text-base sm:text-xl font-extrabold text-teal-700 tabular-nums">
                        {product.offerPrice}
                      </span>
                      <span className="text-xs text-gray-400 line-through tabular-nums">
                        {product.price}
                      </span>
                    </div>
                  ) : product.price ? (
                    <p className="text-base sm:text-xl font-extrabold text-teal-700 mb-2 sm:mb-1.5 tabular-nums">
                      {product.price}
                    </p>
                  ) : null}

                  {/* Action Buttons */}
                  <div className="flex flex-row gap-1.5 sm:gap-2">
                    {/* See Details Button */}
                    <Link
                      // href={`/product/${product.id}`}
                       href={`/product?id=${product.id}`}
                      className="flex-1 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white py-1.5 md:py-2 rounded-lg text-[10px] sm:text-sm font-semibold transition-all text-center whitespace-nowrap shadow-sm hover:shadow-md sheen-on-hover"
                    >
                      <span className="sm:hidden">Details</span>
                      <span className="hidden sm:inline">See Details</span>
                    </Link>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className="flex-1 border border-teal-600 hover:bg-teal-600 hover:text-white text-teal-700 py-1 md:py-2 rounded-lg text-[10px] sm:text-sm font-semibold transition-all flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 hidden md:block" />
                      <span className="sm:hidden inline-flex items-center gap-1 whitespace-nowrap">Add<ShoppingCart className="w-3 h-3 inline-block md:hidden shrink-0" /></span>
                      <span className="hidden sm:inline">Add to Cart</span>
                    </button>
                  </div>
                </div>
              </div>
            ); 
            })}
          </div>

          {/* Show "See All" button if there are more products to show */}
          {!showAllProducts &&
            ((enableServerPagination && hasMore) ||
              (!enableServerPagination && filteredProducts.length > initialProductsCount)) && (
              <div className="mt-8 text-center">
                <button
                  onClick={
                    enableServerPagination && typeof onLoadMore === "function"
                      ? onLoadMore
                      : handleSeeAllClick
                  }
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 px-6 sm:px-8 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-full hover:shadow-lg hover:-translate-y-0.5 transition-all text-sm sm:text-base font-semibold shadow-soft sheen-on-hover disabled:opacity-60"
                >
                  {isLoadingMore
                    ? "Loading..."
                    : enableServerPagination
                    ? "Load More Products"
                    : isHomePage
                    ? `View All Products →`
                    : `See All Products`}
                </button>
              </div>
            )}
          {/* show less button  */}
          {showAllProducts &&
            !enableServerPagination &&
            filteredProducts.length > initialProductsCount && (
              <div className="mt-8 text-center">
                <button
                  onClick={handleShowLessClick}
                  className="px-4 sm:px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm sm:text-base font-medium flex items-center justify-center gap-1 mx-auto"
                >
                  Show Less <ArrowUp />
                </button>
              </div>
            )}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-5 sm:p-8 text-center">
          <div className="text-4xl text-gray-400 mb-4">📦</div>
          <h3 className="text-base sm:text-lg font-medium text-gray-700 mb-2">
            No products available
          </h3>
          <p className="text-sm text-gray-500">
            {selectedBrand
              ? `There are no ${selectedBrand} products in this category.`
              : "There are currently no products in this category."}
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductList;
