
// "use client";

// import React, { useState, useEffect } from "react";
// import { useData } from "@/context/DataContext";
// import { resolveHomeSlides, resolveBranding } from "@/lib/branding";

// const ProductSlider = () => {
//   const [currentSlide, setCurrentSlide] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);
//   const { siteSettings } = useData();

//   const slides = resolveHomeSlides(siteSettings);
//   const branding = resolveBranding(siteSettings);

//   useEffect(() => {
//     if (isPaused) return;

//     const timer = setTimeout(() => {
//       setCurrentSlide((prev) => (prev + 1) % slides.length);
//     }, 5000);

//     return () => clearTimeout(timer);
//   }, [isPaused, currentSlide, slides.length]);

//   useEffect(() => {
//     if (currentSlide > slides.length - 1) {
//       setCurrentSlide(0);
//     }
//   }, [slides.length, currentSlide]);

//   const goToSlide = (index) => {
//     setCurrentSlide(index);
//   };

//   if (slides.length === 0) return null;

//   return (
//     <div
//       className="relative w-full overflow-hidden rounded-t-md"
//       onMouseEnter={() => setIsPaused(true)}
//       onMouseLeave={() => setIsPaused(false)}
//     >
//       {/* Background Image Container */}
//       <div className="relative w-full">
//         {slides.map((slide, index) => (
//           // eslint-disable-next-line @next/next/no-img-element
//           <img
//             key={slide.publicId || slide.url || index}
//             src={slide.url}
//             alt={`Slide ${index + 1}`}
//             width={1200}
//             height={600}
//             loading={index === 0 ? "eager" : "lazy"}
//             className={`w-full h-auto object-contain max-h-[600px] transition-opacity duration-700 ease-in-out ${
//               index === currentSlide
//                 ? "relative opacity-100"
//                 : "absolute inset-0 opacity-0"
//             }`}
//           />
//         ))}
//       </div>

//       {/* Top black shadow overlay + branding (smaller logo/name) */}
//       <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
//         <div className="bg-gradient-to-b from-black/75 via-black/40 to-transparent px-2.5 sm:px-3 pt-2 pb-5 sm:pb-6">
//           <div className="flex items-center gap-1.5 sm:gap-2 max-w-full">
//             {/* eslint-disable-next-line @next/next/no-img-element */}
//             <img
//               src={branding.logoUrl}
//               alt={branding.siteName}
//               width={150}
//               height={48}
//               className="h-5 sm:h-6 md:h-7 w-auto shrink-0 drop-shadow-lg"
//             />

//             <div className="text-white leading-tight min-w-0">
//               <p className="font-semibold tracking-tight text-[10px] sm:text-[11px] md:text-xs truncate drop-shadow-lg">
//                 {branding.siteName}
//               </p>
//               <p className="text-[8px] sm:text-[9px] md:text-[10px] text-amber-400/90 font-medium drop-shadow-lg truncate">
//                 Manufacturer & Wholesaler
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Bottom Section - Navigation Dots */}
//       <div className="absolute bottom-4 left-0 right-0 z-10">
//         <div className="flex justify-center space-x-2">
//           {slides.map((_, index) => (
//             <button
//               key={index}
//               onClick={() => goToSlide(index)}
//               className={`w-3 h-1 rounded-full transition-all duration-300 ${
//                 index === currentSlide
//                   ? "bg-white w-8"
//                   : "bg-white/50 hover:bg-white/80"
//               }`}
//               aria-label={`Go to slide ${index + 1}`}
//             />
//           ))}
//         </div>
//       </div>

//       {/* Auto-Play Indicator - CSS animation */}
//       <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 overflow-hidden">
//         <div
//           key={`${currentSlide}-${isPaused}`}
//           className="h-full bg-teal-400 animate-progressBar"
//           style={{ animationPlayState: isPaused ? "paused" : "running" }}
//         />
//       </div>
//     </div>
//   );
// };

// export default ProductSlider;




"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useData } from "@/context/DataContext";
import { resolveHomeSlides, resolveBranding } from "@/lib/branding";

const ProductSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const { siteSettings } = useData();

  const slides = resolveHomeSlides(siteSettings);
  const branding = resolveBranding(siteSettings);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const timer = setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearTimeout(timer);
  }, [isPaused, currentSlide, slides.length]);

  useEffect(() => {
    if (currentSlide >= slides.length) {
      setCurrentSlide(0);
    }
  }, [slides.length, currentSlide]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  if (!slides.length) return null;

  return (
    <div
      className="
        relative
        mx-auto
        w-full
        max-w-[465px]
        aspect-[465/644]
        max-h-[644px]
        overflow-hidden
        rounded-t-md
        bg-gray-100
      "
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Images */}
      {slides.map((slide, index) => (
        <div
          key={slide.publicId || slide.url || index}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === currentSlide
              ? "z-10 opacity-100"
              : "z-0 opacity-0"
          }`}
        >
          <Image
            src={slide.url}
            alt={`Product slider image ${index + 1}`}
            fill
            priority={index === 0}
            loading={index === 0 ? "eager" : "lazy"}
            quality={80}
            sizes="(max-width: 465px) 100vw, 465px"
            className="object-contain"
          />
        </div>
      ))}

      {/* Branding Overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
        <div className="bg-gradient-to-b from-black/75 via-black/40 to-transparent px-3 pt-3 pb-8">
          <div className="flex items-center gap-2 max-w-full">
            {branding.logoUrl && (
              <Image
                src={branding.logoUrl}
                alt={branding.siteName || "Company logo"}
                width={150}
                height={48}
                className="h-6 md:h-7 w-auto shrink-0 object-contain drop-shadow-lg"
              />
            )}

            <div className="text-white leading-tight min-w-0">
              <p className="font-semibold tracking-tight text-[11px] md:text-xs truncate drop-shadow-lg">
                {branding.siteName}
              </p>

              <p className="text-[9px] md:text-[10px] text-amber-400/90 font-medium drop-shadow-lg truncate">
                Manufacturer & Wholesaler
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 z-20">
          <div className="flex justify-center items-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? "bg-white w-8"
                    : "bg-white/50 hover:bg-white/80 w-3"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Autoplay Progress Bar */}
      {slides.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 z-20 h-1 bg-white/20 overflow-hidden">
          <div
            key={`${currentSlide}-${isPaused}`}
            className="h-full bg-teal-400 animate-progressBar"
            style={{
              animationPlayState: isPaused ? "paused" : "running",
            }}
          />
        </div>
      )}
    </div>
  );
};

export default ProductSlider;
