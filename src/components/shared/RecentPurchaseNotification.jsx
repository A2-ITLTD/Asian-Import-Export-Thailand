"use client";

import React, { useState, useEffect } from "react";
import { X, ShoppingCart, Eye } from "lucide-react";
import { useNavigate } from "@/lib/navigation";
import { useCart } from "@/context/CartContext";

const RecentPurchaseNotification = ({ products = [] }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    if (!products || products.length === 0) return;

    let displayTimeout;
    let cycleTimeout;
    const isMobile = typeof window !== "undefined" && window.innerWidth < 640;

    const showNotification = (index) => {
      setCurrentProduct(products[index]);
      setIsVisible(true);
      setIsAnimating(true);

      const displayTime = isMobile ? 10000 : 10000;

      displayTimeout = setTimeout(() => {
        setIsVisible(false);
        setIsAnimating(false);

        if (products.length > 1) {
          const gapTime = isMobile ? 15000 : 4000;
          cycleTimeout = setTimeout(() => {
            const nextIndex = (index + 1) % products.length;
            setCurrentIndex(nextIndex);
            showNotification(nextIndex);
          }, gapTime);
        }
      }, displayTime);
    };

    const initialTimer = setTimeout(() => {
      showNotification(0);
    }, 3000);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(displayTimeout);
      clearTimeout(cycleTimeout);
    };
  }, [products]);

  const handleClose = () => {
    setIsVisible(false);
    setIsAnimating(false);
  };

  const handleSeeDetails = () => {
    if (currentProduct?.id) {
      navigate(`/product/${currentProduct.id}`);
    }
  };

  const handleAddToCart = () => {
    if (!currentProduct) return;

    const priceStr = currentProduct.offerPrice || currentProduct.price || "0";
    const priceNum = parseFloat(priceStr.replace(/[^0-9.]/g, "")) || 0;

    addToCart({
      id: currentProduct.id,
      name: currentProduct.name,
      price: priceNum,
      offerPrice: currentProduct.offerPrice,
      quantity: 1,
      image: currentProduct.image,
      category: currentProduct.category || "General",
      moq: 50,
      moqUnit: "units",
    });

    // Optional: Show a brief success indicator or close the popup
    // setIsVisible(false);
  };

  const getRandomLocation = () => {
    const locations = [
      "New York, USA",
      "London, UK",
      "Tokyo, Japan",
      "Paris, France",
      "Dubai, UAE",
      "Singapore",
      "Sydney, Australia",
      "Toronto, Canada",
      "Berlin, Germany",
      "Seoul, South Korea",
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  };

  if (!currentProduct) return null;

  return (
    <div
      className={`fixed bottom-4 left-1 right-1 sm:left-4 sm:right-auto w-full max-w-[calc(100%-1rem)] sm:w-[340px] md:w-[400px] z-[100] transition-all duration-500 ease-in-out ${
        isVisible
          ? "translate-x-0 opacity-100"
          : "-translate-x-full opacity-0"
      }`}
    >
      <div className="bg-white rounded-md shadow-2xl overflow-hidden border border-gray-100 animate-slide-in mx-auto sm:mx-0">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-600 px-3 md:px-4 py-1 md:py-1 flex items-center justify-between">
          <span className="text-white text-xs md:text-sm font-semibold">
            🎉Someone just purchased!
          </span>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 rounded-full p-1 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X className="w-3.5 h-3.5 md:w-4 md:h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="px-3 sm:px-4 py-0 md:py-1.5">
          <div className="flex items-start gap-2 md:gap-3 mb-1">
            {/* Product Image */}
            <div className="flex-shrink-0 border border-gray-200 rounded p-1">
              <img
                src={currentProduct.image}
                alt={currentProduct.name}
                className="w-14 h-14 md:w-16 md:h-16 object-contain"
              />
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs md:text-sm font-bold text-gray-900 line-clamp-2 mb-1 md:mb-1 leading-tight">
                {currentProduct.name}
              </h4>
              <p className="text-[10px] md:text-xs text-gray-500 mb-1 md:mb-1.5 flex items-center gap-1">
                📍{getRandomLocation()}
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 md:gap-5">
                <button
                  onClick={handleSeeDetails}
                  className="flex items-center gap-1 text-teal-600 hover:text-orange-500 text-[10px] md:text-xs font-medium transition-colors"
                >
                  <Eye className="w-3 h-3 md:w-3.5 md:h-3.5 flex-shrink-0" />
                  <span className="whitespace-nowrap">See Details</span>
                </button>
                <button
                  onClick={handleAddToCart}
                  className="flex items-center gap-1 text-teal-600 hover:text-orange-500 text-[10px] md:text-xs font-medium transition-colors"
                >
                  <ShoppingCart className="w-3 h-3 md:w-3.5 md:h-3.5 flex-shrink-0" />
                  <span className="whitespace-nowrap">Add to Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer indicator */}
        <div className="h-1 bg-gray-100 relative overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r from-yellow-400 to-orange-600 absolute left-0 top-0 shadow-sm ${
              isAnimating ? 'animate-progress' : ''
            }`}
            style={{ width: isAnimating ? '100%' : '0%' }}
          ></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(-100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes progress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.5s ease-out;
        }
        .animate-progress {
          animation: progress 10s linear forwards;
        }
      `}</style>
    </div>
  );
};

export default RecentPurchaseNotification;
