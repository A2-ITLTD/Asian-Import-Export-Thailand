"use client";

import React, { useState, useEffect } from "react";
import { Link } from "@/lib/navigation";
import Image from "next/image";
import { resolveAssetUrl } from "@/config/site";

const Banner = () => {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  const fullText =
    "Asian Import & Export Co., LTD is a manufacturer and wholesaler serving NC, SC, TN, and VA. With competitive pricing, quality products, strong inventory, and reliable delivery, we build lasting customer relationships.";

  // Typing animation effect - optimized to prevent hydration errors
  useEffect(() => {
    // Start animation only on client side
    if (typeof window === 'undefined') return;

    if (currentIndex < fullText.length) {
      const timer = setTimeout(() => {
        setDisplayText(fullText.substring(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, 40);

      return () => clearTimeout(timer);
    } else {
      // Once typing is complete, blink the cursor
      const cursorTimer = setInterval(() => {
        setShowCursor((prev) => !prev);
      }, 500);

      return () => clearInterval(cursorTimer);
    }
  }, [currentIndex, fullText]);

  return (
    <div className="relative w-full min-h-[450px] sm:max-h-[600px] md:max-h-[650px] lg:max-h-[650px] overflow-hidden">
      {/* Background Image - Optimized */}
      <Image
        src={resolveAssetUrl("/uploads/site/assets/banner-bg.webp")}
        alt="Asian Import Export Banner"
        fill
        priority
        quality={85}
        sizes="100vw"
        className="object-cover"
        style={{
          filter: 'brightness(0.7)'
        }}
      />

      {/* Gradient overlay for depth + readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-teal-950/60 via-teal-900/30 to-teal-950/70" />

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        <div className="relative z-10 flex items-center justify-center h-full px-4 ">
          <div className="md:max-w-4xl max-w-5xl p-6 md:p-8    relative overflow-hidden animate-fadeUp">
            <div className="text-center mb-4">
              <div className="flex justify-center mb-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-4 py-1.5 text-xs sm:text-sm font-semibold text-amber-300 ring-1 ring-white/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Manufacturer &amp; Wholesaler · NC · SC · TN · VA
                </span>
              </div>
              <div className="flex justify-center items-center mb-3">
                <svg
                  className="w-10 h-10 md:w-8 md:h-8 mr-1 md:mr-3 text-amber-500"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <h1 className="text-2xl md:text-4xl font-bold  text-amber-300 drop-shadow-md">
                  Welcome to Asian Import & Export
                </h1>
              </div>
              <div className="h-1 w-24 bg-gradient-to-r from-amber-400 to-teal-500 mx-auto rounded-full mb-2"></div>
            </div>

            <div className="relative p-1 md:p-6 bg-white/80 rounded-xl shadow-inner mb-6 border border-teal-100">
              <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 to-teal-500 rounded-xl blur opacity-30"></div>
              <div className="flex items-start">
                <svg
                  className="w-6 h-6 text-teal-600 mr-1 md:mr-3 mt-1 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                <p className="text-base sm:text-lg md:text-lg lg:text-lg text-gray-800 font-medium leading-relaxed break-words">
                  {displayText}
                  <span
                    className={`inline-block w-1 h-6 bg-teal-600 align-middle ml-1 ${
                      showCursor ? "opacity-100" : "opacity-0"
                    } transition-opacity duration-300`}
                  ></span>
                </p>
              </div>
            </div>

            {/* Call to Action Buttons */}
            <div className="flex flex-row justify-center gap-3 md:gap-5">
              <Link
                to="/products"
                className="relative overflow-hidden group bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white font-semibold py-3 px-4 sm:px-8 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-1 flex-1 md:flex-initial"
              >
                <span className="relative z-10 flex items-center justify-center whitespace-nowrap text-sm sm:text-base">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 mr-1.5 sm:mr-2 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                    ></path>
                  </svg>
                  <span className="hidden xs:inline">Explore Products</span>
                  <span className="xs:hidden">Products</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-teal-700 to-teal-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>

              <Link
                to="/contact"
                className="relative overflow-hidden group bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-3 px-4 sm:px-8 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-1 flex-1 md:flex-initial"
              >
                <span className="relative z-10 flex items-center justify-center whitespace-nowrap text-sm sm:text-base">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 mr-1.5 sm:mr-2 flex-shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="hidden xs:inline">Contact Us</span>
                  <span className="xs:hidden">Contact</span>
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-amber-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-white/90 text-xs sm:text-sm font-medium">
              {[
                { d: "M5 13l4 4L19 7", label: "Quality Certified" },
                { d: "M13 10V3L4 14h7v7l9-11h-7z", label: "Reliable Delivery" },
                { d: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z", label: "Competitive Pricing" },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.d} />
                  </svg>
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
