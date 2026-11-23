
// "use client";
// import React, { useState, useEffect, useRef } from "react";
// import { useData } from "@/context/DataContext";
// import { resolveAssetUrl } from "@/config/site";

// const DEFAULT_SLIDE = "/uploads/site/assets/banner4.png";
// const DEFAULT_DURATION = 5000;

// // Fallback target: 350 days after 2026-01-15 (stable constant, computed once)
// const DEFAULT_TARGET_ISO = (() => {
//   const d = new Date("2026-01-15");
//   d.setDate(d.getDate() + 350);
//   return d.toISOString();
// })();

// const OfferBanner = () => {
//   const { siteSettings } = useData();
//   const banner = siteSettings?.offerBanner || {};

//   // ---------- slides ----------
//   const slides =
//     Array.isArray(banner.slides) && banner.slides.length > 0
//       ? banner.slides
//       : [{ url: resolveAssetUrl(DEFAULT_SLIDE), durationMs: DEFAULT_DURATION }];

//   // Stable primitive for deps (avoids new-array identity churn)
//   const slidesKey = slides.map((s) => s.publicId || s.url).join("|");

//   const [slideIndex, setSlideIndex] = useState(0);

//   // Reset index whenever the slide set changes
//   useEffect(() => {
//     setSlideIndex(0);
//   }, [slidesKey]);

//   // Rotate slides using per-slide duration
//   useEffect(() => {
//     if (slides.length <= 1) return;
//     const duration = slides[slideIndex]?.durationMs || DEFAULT_DURATION;
//     const timer = setTimeout(
//       () => setSlideIndex((i) => (i + 1) % slides.length),
//       duration,
//     );
//     return () => clearTimeout(timer);
//   }, [slideIndex, slidesKey, slides.length]);

//   // ---------- countdown ----------
//   const countdownEnabled = banner.countdownEnabled !== false;
//   const targetDate = banner.countdownTargetDate || DEFAULT_TARGET_ISO;

//   const [timeLeft, setTimeLeft] = useState({
//     weeks: 0,
//     days: 0,
//     hours: 0,
//     minutes: 0,
//     seconds: 0,
//   });
//   const [isAnimating, setIsAnimating] = useState(false);
//   const lastSecondRef = useRef(null);

//   useEffect(() => {
//     if (!countdownEnabled || !targetDate) return;

//     const targetMs = new Date(targetDate).getTime();
//     if (Number.isNaN(targetMs)) return;

//     let animTimeoutId = null;

//     const calc = () => {
//       const diff = targetMs - Date.now();
//       if (diff <= 0) {
//         setTimeLeft({ weeks: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
//         return false;
//       }

//       const seconds = Math.floor((diff / 1000) % 60);

//       // Side effects live here, outside any state updater
//       if (lastSecondRef.current !== seconds) {
//         lastSecondRef.current = seconds;
//         setIsAnimating(true);
//         if (animTimeoutId) clearTimeout(animTimeoutId);
//         animTimeoutId = setTimeout(() => setIsAnimating(false), 300);
//       }

//       setTimeLeft({
//         weeks: Math.floor(diff / (1000 * 60 * 60 * 24 * 7)),
//         days: Math.floor((diff / (1000 * 60 * 60 * 24)) % 7),
//         hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
//         minutes: Math.floor((diff / 1000 / 60) % 60),
//         seconds,
//       });

//       return true;
//     };

//     if (!calc()) return;

//     const intervalId = setInterval(() => {
//       if (!calc()) clearInterval(intervalId);
//     }, 1000);

//     return () => {
//       clearInterval(intervalId);
//       if (animTimeoutId) clearTimeout(animTimeoutId);
//     };
//   }, [countdownEnabled, targetDate]);

//   if (banner.enabled === false) return null;

//   return (
//     <div className="relative w-full bg-white -mt-4 md:-mt-0 md:py-4">
//       <div className="max-w-7xl mx-auto px-1 md:px-4">
//         {/* Banner with Countdown Inside */}
//         <div className="relative w-full h-[180px] md:h-[420px] overflow-hidden rounded-lg">
//           {/* Background Slides (crossfade) */}
//           {slides.map((slide, idx) => (
//             <img
//               key={slide.publicId || idx}
//               src={slide.url}
//               alt={`Offer ${idx + 1}`}
//               className={`absolute inset-0 w-full h-full object-fill transition-opacity duration-700 ${
//                 idx === slideIndex ? "opacity-100" : "opacity-0"
//               }`}
//             />
//           ))}

//           {/* Overlay */}
//           <div className="absolute inset-0 bg-black bg-opacity-10"></div>

//           {/* Countdown Timer - Centered */}
//           {countdownEnabled && (
//             <div className="absolute inset-0 flex items-center justify-center mr-0 md:mr-10">
//               <div className="flex gap-2 md:gap-4">
//                 {/* Weeks */}
//                 <div className="flex flex-col items-center">
//                   <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
//                     <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
//                     <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
//                     <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
//                       {String(timeLeft.weeks).padStart(2, "0")}
//                     </span>
//                   </div>
//                   <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
//                     WEEKS
//                   </span>
//                 </div>

//                 {/* Days */}
//                 <div className="flex flex-col items-center">
//                   <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
//                     <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
//                     <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
//                     <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
//                       {String(timeLeft.days).padStart(2, "0")}
//                     </span>
//                   </div>
//                   <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
//                     DAYS
//                   </span>
//                 </div>

//                 {/* Hours */}
//                 <div className="flex flex-col items-center">
//                   <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
//                     <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
//                     <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
//                     <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
//                       {String(timeLeft.hours).padStart(2, "0")}
//                     </span>
//                   </div>
//                   <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
//                     HOURS
//                   </span>
//                 </div>

//                 {/* Minutes */}
//                 <div className="flex flex-col items-center">
//                   <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
//                     <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
//                     <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
//                     <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
//                       {String(timeLeft.minutes).padStart(2, "0")}
//                     </span>
//                   </div>
//                   <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
//                     MINUTES
//                   </span>
//                 </div>

//                 {/* Seconds - With Animation */}
//                 <div className="flex flex-col items-center">
//                   <div
//                     className={`bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden transition-transform duration-300 animate-pulse-glow ${
//                       isAnimating ? "scale-110" : "scale-100"
//                     }`}
//                   >
//                     <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
//                     <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
//                     <span
//                       className={`text-sm md:text-2xl font-bold text-gray-900 relative z-10 transition-all duration-300 ${
//                         isAnimating ? "scale-125" : "scale-100"
//                       }`}
//                     >
//                       {String(timeLeft.seconds).padStart(2, "0")}
//                     </span>
//                   </div>
//                   <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
//                     SECONDS
//                   </span>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default OfferBanner;


"use client";
import React, { useState, useEffect, useRef } from "react";
import { useData } from "@/context/DataContext";
import { resolveAssetUrl } from "@/config/site";

const DEFAULT_SLIDE = "/uploads/site/assets/banner4.png";
const DEFAULT_DURATION = 5000;

// Fallback target: 350 days after 2026-01-15 (stable constant, computed once)
const DEFAULT_TARGET_ISO = (() => {
  const d = new Date("2026-01-15");
  d.setDate(d.getDate() + 350);
  return d.toISOString();
})();

const OfferBanner = () => {
  const { siteSettings } = useData();
  const banner = siteSettings?.offerBanner || {};

  // ---------- slides ----------
  const slides =
    Array.isArray(banner.slides) && banner.slides.length > 0
      ? banner.slides
      : [{ url: resolveAssetUrl(DEFAULT_SLIDE), durationMs: DEFAULT_DURATION }];

  // Stable primitive for deps (avoids new-array identity churn)
  const slidesKey = slides.map((s) => s.publicId || s.url).join("|");

  const [slideIndex, setSlideIndex] = useState(0);

  // Reset index whenever the slide set changes
  useEffect(() => {
    setSlideIndex(0);
  }, [slidesKey]);

  // Rotate slides using per-slide duration
  useEffect(() => {
    if (slides.length <= 1) return;
    const duration = slides[slideIndex]?.durationMs || DEFAULT_DURATION;
    const timer = setTimeout(
      () => setSlideIndex((i) => (i + 1) % slides.length),
      duration,
    );
    return () => clearTimeout(timer);
  }, [slideIndex, slidesKey, slides.length]);

  // ---------- countdown (per-slide) ----------
  // Resolve the countdown config for the CURRENTLY VISIBLE slide.
  // Priority per slide:
  //   countdownEnabled    : slide.countdownEnabled (boolean) -> banner.countdownEnabled -> true
  //   countdownTargetDate : slide.countdownTargetDate        -> banner.countdownTargetDate -> DEFAULT_TARGET_ISO
  const activeSlide = slides[slideIndex] || slides[0] || {};

  const countdownEnabled =
    typeof activeSlide.countdownEnabled === "boolean"
      ? activeSlide.countdownEnabled
      : banner.countdownEnabled !== false;

  const targetDate =
    activeSlide.countdownTargetDate ||
    banner.countdownTargetDate ||
    DEFAULT_TARGET_ISO;

  // Stable primitives for effect deps
  const targetDateKey =
    targetDate instanceof Date
      ? targetDate.toISOString()
      : String(targetDate || "");

  const [timeLeft, setTimeLeft] = useState({
    weeks: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isAnimating, setIsAnimating] = useState(false);
  const lastSecondRef = useRef(null);

  useEffect(() => {
    if (!countdownEnabled || !targetDateKey) return;

    const targetMs = new Date(targetDateKey).getTime();
    if (Number.isNaN(targetMs)) return;

    // Reset the "last second" tracker so the animation restarts cleanly
    // when the active slide (or its target date) changes.
    lastSecondRef.current = null;

    let animTimeoutId = null;

    const calc = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setTimeLeft({ weeks: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
        return false;
      }

      const seconds = Math.floor((diff / 1000) % 60);

      // Side effects live here, outside any state updater
      if (lastSecondRef.current !== seconds) {
        lastSecondRef.current = seconds;
        setIsAnimating(true);
        if (animTimeoutId) clearTimeout(animTimeoutId);
        animTimeoutId = setTimeout(() => setIsAnimating(false), 300);
      }

      setTimeLeft({
        weeks: Math.floor(diff / (1000 * 60 * 60 * 24 * 7)),
        days: Math.floor((diff / (1000 * 60 * 60 * 24)) % 7),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds,
      });

      return true;
    };

    if (!calc()) return;

    const intervalId = setInterval(() => {
      if (!calc()) clearInterval(intervalId);
    }, 1000);

    return () => {
      clearInterval(intervalId);
      if (animTimeoutId) clearTimeout(animTimeoutId);
    };
  }, [countdownEnabled, targetDateKey, slidesKey, slideIndex]);

  if (banner.enabled === false) return null;

  return (
    <div className="relative w-full bg-white -mt-4 md:-mt-0 md:py-4">
      <div className="max-w-7xl mx-auto px-1 md:px-4">
        {/* Banner with Countdown Inside */}
        <div className="relative w-full h-[180px] md:h-[420px] overflow-hidden rounded-lg">
          {/* Background Slides (crossfade) */}
          {slides.map((slide, idx) => (
            <img
              key={slide.publicId || idx}
              src={slide.url}
              alt={`Offer ${idx + 1}`}
              className={`absolute inset-0 w-full h-full object-fill transition-opacity duration-700 ${
                idx === slideIndex ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-10"></div>

          {/* Countdown Timer - Centered */}
          {countdownEnabled && (
            <div className="absolute inset-0 flex items-center justify-center mr-0 md:mr-10">
              <div className="flex gap-2 md:gap-4">
                {/* Weeks */}
                <div className="flex flex-col items-center">
                  <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
                    <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
                      {String(timeLeft.weeks).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
                    WEEKS
                  </span>
                </div>

                {/* Days */}
                <div className="flex flex-col items-center">
                  <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
                    <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
                      {String(timeLeft.days).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
                    DAYS
                  </span>
                </div>

                {/* Hours */}
                <div className="flex flex-col items-center">
                  <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
                    <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
                      {String(timeLeft.hours).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
                    HOURS
                  </span>
                </div>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                  <div className="bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden animate-pulse-glow">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
                    <span className="text-sm md:text-2xl font-bold text-gray-900 relative z-10">
                      {String(timeLeft.minutes).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
                    MINUTES
                  </span>
                </div>

                {/* Seconds - With Animation */}
                <div className="flex flex-col items-center">
                  <div
                    className={`bg-gradient-to-b from-yellow-300 via-yellow-400 to-yellow-500 rounded-lg w-8 h-8 md:w-14 md:h-14 flex items-center justify-center shadow-xl border-2 border-yellow-600 relative overflow-hidden transition-transform duration-300 animate-pulse-glow ${
                      isAnimating ? "scale-110" : "scale-100"
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                    <div className="absolute inset-0 shadow-[0_0_10px_rgba(250,204,21,0.65),0_0_20px_rgba(250,204,21,0.4),inset_0_0_10px_rgba(255,255,255,0.2)]"></div>
                    <span
                      className={`text-sm md:text-2xl font-bold text-gray-900 relative z-10 transition-all duration-300 ${
                        isAnimating ? "scale-125" : "scale-100"
                      }`}
                    >
                      {String(timeLeft.seconds).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="text-[8px] md:text-xs font-bold text-white mt-1 uppercase tracking-wider drop-shadow-lg">
                    SECONDS
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OfferBanner;