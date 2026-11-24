// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { resolveAssetUrl } from "@/config/site";

// const TruckTireBanner = ({ onBrandClick }) => {
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const intervalRef = useRef(null);

//   // Brand data with images
//   const brands = [
//     {
//       name: "Bridgestone",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/bridgestone.webp"),
//     },
//     {
//       name: "Double Coin",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/doublecoin.webp"),
//     },
//     {
//       name: "Firestone",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/firestone.webp"),
//     },
//     {
//       name: "Goodyear",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/goodyear.webp"),
//     },
//     {
//       name: "Michelin",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/michelin.webp"),
//     },
//     {
//       name: "Roadlux",
//       image: resolveAssetUrl("/uploads/site/assets/truckbanner/roadlux.webp"),
//     },
//   ];

//   const VISIBLE_CARDS = 3;
//   const CARD_WIDTH = 33.333; // percentage width for each card

//   // Auto slide every 3 seconds
//   useEffect(() => {
//     startAutoSlide();
//     return () => stopAutoSlide();
//   }, []);

//   const startAutoSlide = () => {
//     stopAutoSlide();
//     intervalRef.current = setInterval(() => {
//       setCurrentIndex((prev) => {
//         const next = prev + 1;
//         if (next >= brands.length) {
//           return 0;
//         }
//         return next;
//       });
//     }, 3000);
//   };

//   const stopAutoSlide = () => {
//     if (intervalRef.current) clearInterval(intervalRef.current);
//   };

//   const prevSlide = () => {
//     stopAutoSlide();
//     setCurrentIndex((prev) => {
//       if (prev === 0) {
//         return brands.length - 1;
//       }
//       return prev - 1;
//     });
//     startAutoSlide();
//   };

//   const nextSlide = () => {
//     stopAutoSlide();
//     setCurrentIndex((prev) => {
//       if (prev >= brands.length - 1) {
//         return 0;
//       }
//       return prev + 1;
//     });
//     startAutoSlide();
//   };

//   const handleBrandClick = (brandName) => {
//     if (onBrandClick) {
//       onBrandClick(brandName);
//     }
//   };

//   // Calculate visible brands for smooth transition
//   const getVisibleBrands = () => {
//     const visible = [];
//     for (let i = 0; i < VISIBLE_CARDS; i++) {
//       const index = (currentIndex + i) % brands.length;
//       visible.push({ ...brands[index], originalIndex: index });
//     }
//     return visible;
//   };

//   const visibleBrands = getVisibleBrands();

//   return (
//     <div className="mb-4 relative">

//       <div className="relative max-w-6xl mx-auto overflow-hidden">
//         {/* Navigation arrows */}
//         <button
//           onClick={prevSlide}
//           className="absolute left-2 top-1/2 -translate-y-1/2 bg-white text-teal-600 rounded-full p-2 shadow-lg hover:bg-teal-600 hover:text-white z-10 transition-all duration-300"
//           aria-label="Previous"
//         >
//           <svg
//             className="w-4 h-4"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M15 19l-7-7 7-7"
//             />
//           </svg>
//         </button>

//         <button
//           onClick={nextSlide}
//           className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-teal-600 rounded-full p-2 shadow-lg hover:bg-teal-600 hover:text-white z-10 transition-all duration-300"
//           aria-label="Next"
//         >
//           <svg
//             className="w-4 h-4"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M9 5l7 7-7 7"
//             />
//           </svg>
//         </button>

//         {/* Slider container */}
//         <div className="overflow-hidden rounded-lg">
//           <div className="flex gap-4 transition-transform duration-500 ease-in-out">
//             {visibleBrands.map((brand, idx) => (
//               <div
//                 key={`${brand.name}-${idx}`}
//                 className="flex-shrink-0 w-full md:w-1/3"
//               >
//                 <div
//                   className="rounded-lg shadow-lg overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl relative group h-32 md:h-44 "
//                   onClick={() => handleBrandClick(brand.name)}
//                   style={{
//                     backgroundImage: `url(${brand.image})`,
//                     backgroundSize: '100% 100%',
//                     backgroundPosition: 'center',
//                     backgroundRepeat: 'no-repeat'
//                   }}
//                 >
//                   {/* Overlay for better button visibility */}


//                   {/* Content */}
//                   <div className="relative h-full flex items-end justify-end p-2">
//                     {/* Shop Now Button */}
//                     <button className="bg-transparent border border-teal-200 text-sm text-teal-600 px-3 py-1 rounded-full font-semibold transition-all duration-300 hover:bg-teal-600 hover:text-white hover:border-teal-100 shadow-lg transform group-hover:scale-110 ">
//                        Shop Now
//                     </button>

//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Indicator dots */}
//         <div className="flex justify-center gap-2 mt-2">
//           {brands.map((_, idx) => (
//             <button
//               key={idx}
//               onClick={() => {
//                 stopAutoSlide();
//                 setCurrentIndex(idx);
//                 startAutoSlide();
//               }}
//               className={`w-2 h-1.5 rounded-full transition-all duration-300 ${
//                 idx === currentIndex
//                   ? "bg-teal-600 w-9"
//                   : "bg-gray-300 hover:bg-gray-400"
//               }`}
//               aria-label={`Go to slide ${idx + 1}`}
//             />
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TruckTireBanner;



"use client";

import React, { useState, useEffect, useRef } from "react";
import { resolveAssetUrl } from "@/config/site";
import dataService from "@/services/dataService";

const TruckTireBanner = ({ onBrandClick }) => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef(null);

  const VISIBLE_CARDS = 3;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await dataService.getTruckTireBrands();
        if (!cancelled) setBrands(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load truck tire brands:", err);
        if (!cancelled) setBrands([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Reset index if brands change
  useEffect(() => {
    setCurrentIndex(0);
  }, [brands.length]);

  useEffect(() => {
    if (brands.length <= 1) return;
    startAutoSlide();
    return () => stopAutoSlide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brands.length]);

  const startAutoSlide = () => {
    stopAutoSlide();
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1 >= brands.length ? 0 : prev + 1));
    }, 3000);
  };

  const stopAutoSlide = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const prevSlide = () => {
    stopAutoSlide();
    setCurrentIndex((prev) => (prev === 0 ? brands.length - 1 : prev - 1));
    startAutoSlide();
  };

  const nextSlide = () => {
    stopAutoSlide();
    setCurrentIndex((prev) =>
      prev >= brands.length - 1 ? 0 : prev + 1
    );
    startAutoSlide();
  };

  const handleBrandClick = (brandName) => {
    if (onBrandClick) onBrandClick(brandName);
  };

  const getVisibleBrands = () => {
    if (brands.length === 0) return [];
    const count = Math.min(VISIBLE_CARDS, brands.length);
    const visible = [];
    for (let i = 0; i < count; i++) {
      const index = (currentIndex + i) % brands.length;
      visible.push({ ...brands[index], originalIndex: index });
    }
    return visible;
  };

  const visibleBrands = getVisibleBrands();

  // Don't render anything while loading or if no brands configured
  if (loading || brands.length === 0) return null;

  return (
    <div className="mb-4 relative">
      <div className="relative max-w-6xl mx-auto overflow-hidden">
        {brands.length > VISIBLE_CARDS && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white text-teal-600 rounded-full p-2 shadow-lg hover:bg-teal-600 hover:text-white z-10 transition-all duration-300"
              aria-label="Previous"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-teal-600 rounded-full p-2 shadow-lg hover:bg-teal-600 hover:text-white z-10 transition-all duration-300"
              aria-label="Next"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        <div className="overflow-hidden rounded-lg">
          <div className="flex gap-4 transition-transform duration-500 ease-in-out">
            {visibleBrands.map((brand, idx) => (
              <div key={`${brand.id || brand.name}-${idx}`} className="flex-shrink-0 w-full md:w-1/3">
                <div
                  className="rounded-lg shadow-lg overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl relative group h-32 md:h-44"
                  onClick={() => handleBrandClick(brand.name)}
                  style={{
                    backgroundImage: `url(${resolveAssetUrl(brand.image)})`,
                    backgroundSize: "100% 100%",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                  }}
                >
                  <div className="relative h-full flex items-end justify-end p-2">
                    <button className="bg-transparent border border-teal-200 text-sm text-teal-600 px-3 py-1 rounded-full font-semibold transition-all duration-300 hover:bg-teal-600 hover:text-white hover:border-teal-100 shadow-lg transform group-hover:scale-110">
                      Shop Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {brands.length > 1 && (
          <div className="flex justify-center gap-2 mt-2">
            {brands.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  stopAutoSlide();
                  setCurrentIndex(idx);
                  startAutoSlide();
                }}
                className={`w-2 h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "bg-teal-600 w-9" : "bg-gray-300 hover:bg-gray-400"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TruckTireBanner;