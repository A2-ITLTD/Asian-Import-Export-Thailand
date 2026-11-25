// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { FaBars, FaTimes, FaChevronDown } from "react-icons/fa";
// import { ShoppingBag, User, LogOut, ChevronDown, LayoutDashboard, ShoppingCart } from "lucide-react";
// import { Link, useNavigate, useLocation, usePathname } from "@/lib/navigation";
// import Image from "next/image";
// import { useCart } from "@/context/CartContext";
// import { useAuth } from "@/context/AuthContext";
// import { useData } from "@/context/DataContext";
// import { resolveBranding } from "@/lib/branding";
// import AuthModal from "@/components/Auth/AuthModal";
// import dataService from "@/services/dataService";

// const Navbar = () => {
//   const pathname = usePathname();
//   const isDashboard = pathname.startsWith("/dashboard");

//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isProductsOpen, setIsProductsOpen] = useState(false);
//   const [isProfileOpen, setIsProfileOpen] = useState(false);
//   const [authModalOpen, setAuthModalOpen] = useState(false);
//   const [productCategories, setProductCategories] = useState([]);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { getCartItemCount, toggleCart } = useCart();
//   const { user, userProfile, logout } = useAuth();
//   const { siteSettings } = useData();
//   const branding = resolveBranding(siteSettings);
//   const productsDropdownRef = useRef(null);
//   const profileDropdownRef = useRef(null);

//   const toggleMenu = () => {
//     setIsMenuOpen(!isMenuOpen);
//   };

//   const toggleProducts = () => {
//     setIsProductsOpen(!isProductsOpen);
//   };

//   // Close products dropdown when clicking outside
//   useEffect(() => {
//     if (isDashboard) return undefined;

//     const handleClickOutside = (event) => {
//       if (productsDropdownRef.current && !productsDropdownRef.current.contains(event.target)) {
//         setIsProductsOpen(false);
//       }
//       if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
//         setIsProfileOpen(false);
//       }
//     };

//     if (isProductsOpen || isProfileOpen) {
//       document.addEventListener("mousedown", handleClickOutside);
//     }

//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [isDashboard, isProductsOpen, isProfileOpen]);

//   const handleLogout = async () => {
//     await logout();
//     setIsProfileOpen(false);
//   };

//   // Helper function to convert name to URL slug
//   const nameToSlug = (name) => {
//     return String(name || "")
//       .toLowerCase()
//       .replace(/\s+/g, "-")
//       .replace(/[^a-z0-9-]/g, "");
//   };

//   useEffect(() => {
//     if (isDashboard) return undefined;

//     let isMounted = true;

//     const loadCategories = async () => {
//       try {
//         const categories = await dataService.getCategories();
//         if (!isMounted) return;

//         const mapped = categories
//           .filter((category) => category?.isActive !== false)
//           .map((category) => ({
//             name: String(category?.name || "").trim(),
//             categorySlug: nameToSlug(category?.name || ""),
//             items: Array.isArray(category?.subcategories)
//               ? category.subcategories
//                   .filter((sub) => sub?.isActive !== false)
//                   .map((sub) => String(sub?.name || "").trim())
//                   .filter(Boolean)
//               : [],
//           }))
//           .filter((category) => category.name && category.items.length > 0);

//         setProductCategories(mapped);
//       } catch (_error) {
//         if (isMounted) {
//           setProductCategories([]);
//         }
//       }
//     };

//     loadCategories();

//     return () => {
//       isMounted = false;
//     };
//   }, [isDashboard]);

//   if (isDashboard) return null;

//   const handleProductClick = (categorySlug, subcategoryName) => {
//     const subcategorySlug = nameToSlug(subcategoryName);
//     const path = `/products/c/${categorySlug}/${subcategorySlug}/`;
//     navigate(path);
//     setIsProductsOpen(false);
//     setIsMenuOpen(false);
//   };

//   const handleViewAllProducts = () => {
//     navigate("/products");
//     setIsProductsOpen(false);
//     setIsMenuOpen(false);
//   };

//   // active link classes
//   const getLinkClasses = (path) =>
//     `relative text-sm font-medium px-3 py-2 rounded-full transition-all duration-200 ${
//       location.pathname === path
//         ? "text-amber-300 bg-white/10"
//         : "text-white/90 hover:text-amber-200 hover:bg-white/10"
//     }`;

//   const getMobileLinkClasses = (path) =>
//     `text-white text-sm font-medium py-2.5 px-3 rounded-md transition-colors ${
//       location.pathname === path
//         ? "bg-teal-700 text-amber-300"
//         : "hover:bg-teal-700"
//     }`;

//   return (
//     <nav className="bg-gradient-to-r from-teal-800/95 to-teal-600/95 backdrop-blur-md border-b border-white/10 shadow-md px-2 sm:px-4 py-1 sticky top-0 z-50">
//       <div className="flex items-center justify-between">
//         {/* Logo */}
//         <div className="flex items-center">
//           <Link to="/" className="flex items-center group">
//             {/* eslint-disable-next-line @next/next/no-img-element */}
//             <img
//               src={branding.logoUrl}
//               alt={branding.siteName}
//               width={150}
//               height={48}
//               className="h-9 md:h-11 w-auto transition-transform duration-200 group-hover:scale-105"
//             />
//             <div className="ml-1.5 text-white leading-tight max-w-[190px] sm:max-w-none">
//               <p className="font-semibold tracking-tight md:text-base text-xs sm:text-sm">{branding.siteName}</p>
//               <p className="md:text-xs text-[10px] sm:text-xs text-amber-400/90 font-medium">Manufacturer & Wholesaler</p>
//             </div>
//           </Link>
//         </div>
//         {/* Desktop Navigation */}
//         <div className="hidden lg:flex items-center space-x-1">
//           <Link to="/" className={getLinkClasses("/")}>
//             Home
//           </Link>

//           <div className="relative" ref={productsDropdownRef}>
//             <button
//               onClick={toggleProducts}
//               className={`text-sm font-medium flex items-center gap-1 px-3 py-2 rounded-full transition-all duration-200 ${
//                 location.pathname === "/products" || isProductsOpen
//                   ? "text-amber-300 bg-white/10"
//                   : "text-white/90 hover:text-amber-300 hover:bg-white/10"
//               }`}
//             >
//               Products
//               <FaChevronDown className={`text-xs transition-transform duration-200 ${isProductsOpen ? "rotate-180" : ""}`} />
//             </button>

//             {isProductsOpen && (
//               <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white shadow-2xl rounded-lg p-4 w-[700px] max-w-[90vw] z-20 border border-teal-200">
//                 <div className="flex gap-3 flex-wrap">
//                   {productCategories.length > 0 ? (
//                     productCategories.map((category) => (
//                       <div key={category.categorySlug} className="flex-1 min-w-[130px]">
//                         <h3 className="text-sm font-bold text-teal-800 pb-1 mb-2 border-b border-teal-200 truncate" title={category.name}>
//                           {category.name}
//                         </h3>
//                         <div className="space-y-0.5">
//                           {category.items.map((item) => (
//                             <button
//                               key={`${category.categorySlug}-${item}`}
//                               onClick={() => handleProductClick(category.categorySlug, item)}
//                               className="block w-full text-left py-1 px-2 hover:bg-teal-50 rounded text-xs text-gray-700"
//                             >
//                               {item}
//                             </button>
//                           ))}
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="w-full text-sm text-gray-500 px-2 py-1">Loading categories...</div>
//                   )}
//                 </div>

//                 {/* View All Products */}
//                 <div className="mt-4 pt-3 border-t border-teal-200">
//                   <button
//                     onClick={handleViewAllProducts}
//                     className="block w-full py-1.5 px-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white font-medium rounded text-xs text-center hover:from-teal-700 hover:to-teal-800"
//                   >
//                     View All Products
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>

//           <Link to="/aboutUs" className={getLinkClasses("/aboutUs")}>
//             About Us
//           </Link>
//           <Link to="/contact" className={getLinkClasses("/contact")}>
//             Contact
//           </Link>
          
//           {/* Cart Button */}
//           <button
//             onClick={toggleCart}
//             className="relative text-white/90 hover:text-amber-300 hover:bg-white/10 px-3 py-2 rounded-full transition-all duration-200"
//           >
//             <div className="flex items-center gap-1.5">
//               <ShoppingCart className="w-[18px] h-[18px]" />
//               <span className="text-sm font-medium">Cart</span>
//               {getCartItemCount() > 0 && (
//                 <span className="ml-0.5 bg-amber-500 text-teal-900 text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center shadow-sm">
//                   {getCartItemCount()}
//                 </span>
//               )}
//             </div>
//           </button>
//         </div>

//         {/* Right side text */}
//         <div className="hidden lg:flex items-center space-x-3">
//           {/* Profile/Login Section */}
//           {user ? (
//             <div className="relative" ref={profileDropdownRef}>
//               <button
//                 onClick={() => setIsProfileOpen(!isProfileOpen)}
//                 className="flex items-center gap-2 text-white/90 hover:text-amber-300 hover:bg-white/10 pl-1 pr-2.5 py-1 rounded-full transition-all duration-200"
//               >
//                 <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center overflow-hidden border-2 border-white/30">
//                   {user.photoURL ? (
//                     <Image
//                       src={user.photoURL}
//                       alt="Profile"
//                       width={32}
//                       height={32}
//                       className="w-full h-full object-cover"
//                     />
//                   ) : (
//                     <User className="w-5 h-5" />
//                   )}
//                 </div>
//                 <span className="text-sm font-medium max-w-[100px] truncate">
//                   {userProfile?.fullName || user.displayName || "User"}
//                 </span>
//                 <ChevronDown className={`w-4 h-4 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
//               </button>

//               {isProfileOpen && (
//                 <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
//                   <div className="px-4 py-2 border-b border-gray-100">
//                     <p className="text-sm font-medium text-gray-900 truncate">
//                       {userProfile?.fullName || user.displayName}
//                     </p>
//                     <p className="text-xs text-gray-500 truncate">{user.email}</p>
//                   </div>
//                   <button
//                     onClick={() => {
//                       navigate("/dashboard");
//                       setIsProfileOpen(false);
//                     }}
//                     className="w-full flex items-center gap-2 px-4 py-2 text-sm text-teal-600 hover:bg-teal-50 transition-colors"
//                   >
//                     <LayoutDashboard className="w-4 h-4" />
//                     Dashboard
//                   </button>
//                   <button
//                     onClick={handleLogout}
//                     className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
//                   >
//                     <LogOut className="w-4 h-4" />
//                     Sign Out
//                   </button>
//                 </div>
//               )}
//             </div>
//           ) : (
//             <button
//               onClick={() => setAuthModalOpen(true)}
//               className="flex items-center gap-2 text-white/90 hover:text-amber-300 hover:bg-white/10 pl-1 pr-3 py-1 rounded-full transition-all duration-200"
//             >
//               <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center border border-white/25">
//                 <User className="w-4 h-4" />
//               </div>
//               <span className="text-sm font-medium">Sign In</span>
//             </button>
//           )}

//           <div className="text-white text-xs border-l border-white/20 pl-3 leading-tight">
//             <div className="font-semibold">Import & Export Experts</div>
//             <div className="text-amber-300/80">Since 2017</div>
//           </div>
//         </div>
        

//         {/* Mobile Menu Button */}
//         <div className="flex items-center lg:hidden">
//           <button
//             className="text-white p-1.5 sm:p-2 rounded-lg hover:bg-teal-700"
//             onClick={toggleMenu}
//           >
//             {isMenuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
//           </button>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       {isMenuOpen && (
//         <>
//           {/* Overlay */}
//           <div 
//             className="fixed inset-0 bg-black bg-opacity-50 lg:hidden pointer-events-auto"
//             style={{ top: '52px', zIndex: 30 }}
//             onClick={(e) => {
//               e.stopPropagation();
//               setIsMenuOpen(false);
//             }}
//           />
          
//           {/* Menu Content */}
//           <div 
//             className="lg:hidden mt-3 py-3 border-t border-teal-700 bg-teal-800 rounded-lg relative pointer-events-auto max-h-[75vh] overflow-y-auto" 
//             style={{ zIndex: 40 }}
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex flex-col space-y-1 px-3">
//               <Link
//                 to="/"
//                 className={getMobileLinkClasses("/")}
//                 onClick={() => setIsMenuOpen(false)}
//               >
//                 Home
//               </Link>

//               <Link
//                 to="/products"
//                 className={getMobileLinkClasses("/products")}
//                 onClick={() => setIsMenuOpen(false)}
//               >
//                 Products
//               </Link>

//               <button
//                 onClick={() => {
//                   toggleCart();
//                   setIsMenuOpen(false);
//                 }}
//                 className="relative text-white hover:text-amber-300 transition-colors py-2.5 px-3 rounded-md hover:bg-teal-700 text-left"
//               >
//                 <div className="flex items-center gap-2">
//                   <ShoppingCart className="w-4 h-4" />
//                   <span className="text-sm font-medium">Cart</span>
//                   {getCartItemCount() > 0 && (
//                     <span className="ml-1 bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center">
//                       {getCartItemCount()}
//                     </span>
//                   )}
//                 </div>
//               </button>

//               <Link
//                 to="/aboutUs"
//                 className={getMobileLinkClasses("/aboutUs")}
//                 onClick={() => setIsMenuOpen(false)}
//               >
//                 About Us
//               </Link>
//               <Link
//                 to="/contact"
//                 className={getMobileLinkClasses("/contact")}
//                 onClick={() => setIsMenuOpen(false)}
//               >
//                 Contact
//               </Link>

//               {/* Mobile Profile/Login */}
//               {user ? (
//                 <div className="border-t border-teal-700 mt-2 pt-2">
//                   <div className="flex items-center gap-3 px-3 py-2 text-white">
//                     <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center overflow-hidden">
//                       {user.photoURL ? (
//                         <Image
//                           src={user.photoURL}
//                           alt="Profile"
//                           width={32}
//                           height={32}
//                           className="w-full h-full object-cover"
//                         />
//                       ) : (
//                         <User className="w-5 h-5" />
//                       )}
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <p className="text-sm font-medium truncate">
//                         {userProfile?.fullName || user.displayName}
//                       </p>
//                       <p className="text-xs text-teal-200 truncate">{user.email}</p>
//                     </div>
//                   </div>
//                   <button
//                     onClick={() => {
//                       navigate("/dashboard");
//                       setIsMenuOpen(false);
//                     }}
//                     className="w-full flex items-center gap-2 px-3 py-2 text-sm text-teal-200 hover:bg-teal-700 transition-colors rounded-md"
//                   >
//                     <LayoutDashboard className="w-4 h-4" />
//                     Dashboard
//                   </button>
//                   <button
//                     onClick={() => {
//                       handleLogout();
//                       setIsMenuOpen(false);
//                     }}
//                     className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-300 hover:bg-teal-700 transition-colors rounded-md"
//                   >
//                     <LogOut className="w-4 h-4" />
//                     Sign Out
//                   </button>
//                 </div>
//               ) : (
//                 <button
//                   onClick={() => {
//                     setAuthModalOpen(true);
//                     setIsMenuOpen(false);
//                   }}
//                   className="flex items-center gap-2 px-3 py-2.5 text-sm text-white hover:bg-teal-700 rounded-md transition-colors"
//                 >
//                   <User className="w-5 h-5" />
//                   <span className="font-medium">Sign In / Register</span>
//                 </button>
//               )}
//             </div>
//           </div>
//         </>
//       )}

//       {/* Auth Modal */}
//       <AuthModal
//         isOpen={authModalOpen}
//         onClose={() => setAuthModalOpen(false)}
//       />
//     </nav>
//   );
// };


"use client";

import React, { useState, useEffect, useRef } from "react";
import { FaBars, FaTimes, FaChevronDown } from "react-icons/fa";
import {
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  ShoppingCart,
  ChevronRight,
  Package,
  BadgeCheck,
  Globe2,
  ArrowRight,
  Factory,
} from "lucide-react";

import { Link, useNavigate, useLocation, usePathname } from "@/lib/navigation";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { resolveBranding } from "@/lib/branding";
import AuthModal from "@/components/Auth/AuthModal";
import dataService from "@/services/dataService";

const Navbar = () => {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith("/dashboard");

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [productCategories, setProductCategories] = useState([]);
  const [activeCategorySlug, setActiveCategorySlug] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const { getCartItemCount, toggleCart } = useCart();
  const { user, userProfile, logout } = useAuth();
  const { siteSettings } = useData();

  const branding = resolveBranding(siteSettings);

  const productsDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  const activeCategory =
    productCategories.find(
      (category) => category.categorySlug === activeCategorySlug
    ) || productCategories[0];

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProducts = () => {
    setIsProductsOpen(!isProductsOpen);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    if (isDashboard) return undefined;

    const handleClickOutside = (event) => {
      if (
        productsDropdownRef.current &&
        !productsDropdownRef.current.contains(event.target)
      ) {
        setIsProductsOpen(false);
      }

      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
      }
    };

    if (isProductsOpen || isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDashboard, isProductsOpen, isProfileOpen]);

  const handleLogout = async () => {
    await logout();
    setIsProfileOpen(false);
  };

  // Convert category name into URL slug
  const nameToSlug = (name) => {
    return String(name || "")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  };

  // Load product categories
  useEffect(() => {
    if (isDashboard) return undefined;

    let isMounted = true;

    const loadCategories = async () => {
      try {
        const categories = await dataService.getCategories();

        if (!isMounted) return;

        const mapped = categories
          .filter((category) => category?.isActive !== false)
          .map((category) => ({
            name: String(category?.name || "").trim(),
            categorySlug: nameToSlug(category?.name || ""),
            icon: category?.icon || "📦", // Grab dynamic emoji icon from backend
            items: Array.isArray(category?.subcategories)
              ? category.subcategories
                  .filter((sub) => sub?.isActive !== false)
                  .map((sub) => String(sub?.name || "").trim())
                  .filter(Boolean)
              : [],
          }))
          .filter((category) => category.name && category.items.length > 0);

        setProductCategories(mapped);

        if (mapped.length > 0) {
          setActiveCategorySlug((current) =>
            mapped.some((category) => category.categorySlug === current)
              ? current
              : mapped[0].categorySlug
          );
        }
      } catch (_error) {
        if (isMounted) {
          setProductCategories([]);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, [isDashboard]);

  if (isDashboard) return null;

  // Navigate to selected subcategory
// const handleProductClick = (categorySlug, subcategoryName) => {
//   const subcategorySlug = nameToSlug(subcategoryName);
//   const path = `/products/c/${categorySlug}/${subcategorySlug}/`;

//   // Normalize trailing slash so "/x/y/" and "/x/y" compare equal
//   const currentPath = String(location?.pathname || "").replace(/\/+$/, "");
//   const targetPath = path.replace(/\/+$/, "");

//   setIsProductsOpen(false);
//   setIsMenuOpen(false);

//   // Already on this exact subcategory → do nothing (avoids no-op navigation blank state)
//   if (currentPath === targetPath) {
//     return;
//   }

//   navigate(path);
// };


// Navigate to selected subcategory (query-param route)
const handleProductClick = (categorySlug, subcategoryName) => {
  const subcategorySlug = nameToSlug(subcategoryName);

  const targetPath = `/products/c/catalog`;
  const targetQuery = `?category=${encodeURIComponent(
    categorySlug
  )}&subcategory=${encodeURIComponent(subcategorySlug)}`;
  const fullUrl = `${targetPath}${targetQuery}`;

  // Current URL components (for "already on this subcategory" check)
  const currentPath = String(location?.pathname || "").replace(/\/+$/, "");
  const currentSearch =
    typeof window !== "undefined" ? window.location.search : "";

  setIsProductsOpen(false);
  setIsMenuOpen(false);

  // Already on this exact subcategory → do nothing (avoids no-op navigation)
  if (currentPath === targetPath && currentSearch === targetQuery) {
    return;
  }

  navigate(fullUrl);
};

  // Navigate to all products
  const handleViewAllProducts = () => {
    navigate("/products");
    setIsProductsOpen(false);
    setIsMenuOpen(false);
  };

  // Active desktop link classes
  const getLinkClasses = (path) =>
    `relative text-sm font-medium px-3 py-2 rounded-full transition-all duration-200 ${
      location.pathname === path
        ? "text-amber-300 bg-white/10"
        : "text-white/90 hover:text-amber-200 hover:bg-white/10"
    }`;

  // Active mobile link classes
  const getMobileLinkClasses = (path) =>
    `text-white text-sm font-medium py-2.5 px-3 rounded-md transition-colors ${
      location.pathname === path
        ? "bg-teal-700 text-amber-300"
        : "hover:bg-teal-700"
    }`;

  return (
    <nav className="bg-gradient-to-r from-teal-800/95 to-teal-600/95 backdrop-blur-md border-b border-white/10 shadow-md px-2 sm:px-4 py-1 sticky top-0 z-50">

      <div className="flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center">
          <Link to="/" className="flex items-center group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={branding.logoUrl}
              alt={branding.siteName}
              width={150}
              height={48}
              className="h-9 md:h-11 w-auto transition-transform duration-200 group-hover:scale-105"
            />

            <div className="ml-1.5 text-white leading-tight max-w-[190px] sm:max-w-none">
              <p className="font-semibold tracking-tight md:text-base text-xs sm:text-sm">
                {branding.siteName}
              </p>

              <p className="md:text-xs text-[10px] sm:text-xs text-amber-400/90 font-medium">
                Manufacturer & Wholesaler
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-1">

          <Link to="/" className={getLinkClasses("/")}>
            Home
          </Link>

          {/* Products Mega Menu */}
          <div className="relative" ref={productsDropdownRef}>

            <button
              onClick={toggleProducts}
              className={`text-sm font-medium flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-200 ${
                location.pathname === "/products" || isProductsOpen
                  ? "text-amber-300 bg-white/10"
                  : "text-white/90 hover:text-amber-300 hover:bg-white/10"
              }`}
            >
              Products

              <FaChevronDown
                className={`text-[10px] transition-transform duration-300 ${
                  isProductsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProductsOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 z-50">

                <div className="w-[900px] max-w-[94vw] bg-white rounded-[18px] border border-gray-200 shadow-[0_20px_60px_rgba(0,0,0,0.18)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">

                  {/* 3-COLUMN GRID: left = categories, center = subcategories, right = promo */}
                  <div className="grid grid-cols-[240px_1fr_220px]">

                    {/* LEFT COLUMN - CATEGORIES */}
                    <div className="bg-slate-50/90 border-r border-gray-100 px-3.5 py-3 flex flex-col">
                      <div className="flex items-center justify-between mb-2 px-1">
                        <h3 className="text-[10px] font-bold tracking-[0.12em] text-gray-400 uppercase">
                         All Categories
                        </h3>
                     
                      </div>

                      <div className="space-y-0.5 flex-1">
                        {productCategories.length > 0 ? (
                          productCategories.map((category) => {
                            const isActive =
                              activeCategory?.categorySlug ===
                              category.categorySlug;

                            return (
                              <button
                                key={category.categorySlug}
                                onMouseEnter={() =>
                                  setActiveCategorySlug(category.categorySlug)
                                }
                                onClick={() =>
                                  setActiveCategorySlug(category.categorySlug)
                                }
                                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left border transition-all duration-200 ${
                                  isActive
                                    ? "bg-white border-teal-200 text-teal-800 shadow-sm"
                                    : "border-transparent text-gray-600 hover:bg-white hover:border-gray-200"
                                }`}
                              >
                                {/* Dynamic Emoji Icon from Backend */}
                             {/* Dynamic Emoji Icon from Backend - static, no hover color */}
<span className="w-7 h-7 shrink-0 flex items-center justify-center rounded-md bg-slate-100 text-[14px]">
  {category.icon}
</span>

                                <span
                                  className={`flex-1 text-[12.5px] font-medium truncate ${
                                    isActive
                                      ? "text-teal-800 font-semibold"
                                      : "text-gray-600"
                                  }`}
                                >
                                  {category.name}
                                </span>

                                <ChevronRight
                                  className={`w-3.5 h-3.5 shrink-0 transition-all ${
                                    isActive
                                      ? "text-teal-600"
                                      : "text-gray-300"
                                  }`}
                                />
                              </button>
                            );
                          })
                        ) : (
                          <p className="text-xs text-gray-400 text-center py-6">
                            Loading categories...
                          </p>
                        )}
                      </div>
                    </div>

                    {/* CENTER COLUMN - SUBCATEGORIES & BOTTOM BADGES */}
                    <div className="flex flex-col min-w-0 border-r border-gray-100">
                      
                      {/* Subcategories Area */}
                      <div className="flex-1 px-4 pt-3 flex flex-col">
                        {activeCategory ? (
                          <>
                            <div className="pb-2 mb-1 border-b border-gray-100">
                              <h3 className="text-[15px] font-bold text-gray-900">
                                {activeCategory.name}
                              </h3>
                              <p className="text-[11px] text-gray-500 mt-0.5">
                                Explore our {activeCategory.name.toLowerCase()} collection
                              </p>
                            </div>

                            <div className="flex-1 py-1 space-y-0.5">
                              {activeCategory.items.map((item) => (
                                <button
                                  key={`${activeCategory.categorySlug}-${item}`}
                                  onClick={() =>
                                    handleProductClick(
                                      activeCategory.categorySlug,
                                      item
                                    )
                                  }
                                  className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md text-left hover:bg-teal-50 transition-all duration-150 group"
                                >
                                  <span className="w-1 h-1 rounded-full bg-teal-400 shrink-0"></span>
                                  <span className="flex-1 text-[12.5px] font-medium text-gray-700 group-hover:text-teal-800 truncate">
                                    {item}
                                  </span>
                                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                                </button>
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-xs text-gray-400">
                            Select a category to explore products.
                          </div>
                        )}
                      </div>

                      {/* Bottom Badges & View All in Center Column */}
                      <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between bg-white mt-auto">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <BadgeCheck className="w-3.5 h-3.5 text-teal-500" />
                            <span className="text-[10.5px] font-medium">
                              Quality Focused
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <Globe2 className="w-3.5 h-3.5 text-teal-500" />
                            <span className="text-[10.5px] font-medium">
                              Global Business
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={handleViewAllProducts}
                          className="flex items-center gap-1 bg-teal-700 hover:bg-teal-800 text-white text-[10.5px] font-semibold px-3 py-1.5 rounded-md transition-all duration-200 shadow-sm hover:shadow-md whitespace-nowrap"
                        >
                          View All Products
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* RIGHT COLUMN - PROMO CARD & FACTORY INFO */}
                    <div className="px-3 pt-3 pb-3 flex flex-col gap-3">
                      {/* Promo Card */}
                      <div className="w-full rounded-xl bg-gradient-to-br from-teal-700 via-teal-800 to-[#064e48] p-4 text-white shadow-lg relative overflow-hidden">
                        <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/5"></div>
                        <div className="absolute -left-8 -bottom-8 w-24 h-24 rounded-full bg-white/5"></div>

                        <div className="relative z-10">
                          <span className="inline-flex items-center gap-1 bg-amber-400/20 text-amber-300 text-[9px] font-bold tracking-wider uppercase px-2 py-1 rounded-full mb-2.5">
                            <Factory className="w-2.5 h-2.5" />
                            Factory Direct
                          </span>

                          <h3 className="text-[14px] font-bold leading-snug mb-1.5">
                            Quality at Wholesale Prices
                          </h3>

                          <p className="text-[10.5px] text-teal-50/90 leading-relaxed">
                            Competitive bulk pricing & solutions for your business.
                          </p>

                          <div className="border-t border-white/15 mt-3 pt-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] text-teal-100">
                                Wholesale Enquiries
                              </span>
                              <span className="text-[10px] font-bold text-amber-300">
                                Available
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              navigate("/contact");
                              setIsProductsOpen(false);
                            }}
                            className="w-full mt-3 flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-teal-950 text-[11px] font-bold py-2 px-2 rounded-md transition-all duration-200 hover:shadow-lg"
                          >
                            Request Bulk Quote
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Factory Direct Supply Info Card */}
                      <div className="p-2.5 bg-slate-50 border border-gray-100 rounded-lg shadow-sm">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                          <p className="text-[11px] font-semibold text-teal-800">
                            Factory Direct Supply
                          </p>
                        </div>
                        <p className="text-[10px] leading-relaxed text-gray-500">
                          Bulk pricing & OEM branding options available.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>

          <Link to="/aboutUs" className={getLinkClasses("/aboutUs")}>
            About Us
          </Link>

          <Link to="/contact" className={getLinkClasses("/contact")}>
            Contact
          </Link>

          {/* Cart Button */}
          <button
            onClick={toggleCart}
            className="relative text-white/90 hover:text-amber-300 hover:bg-white/10 px-3 py-2 rounded-full transition-all duration-200"
          >
            <div className="flex items-center gap-1.5">
              <ShoppingCart className="w-[18px] h-[18px]" />
              <span className="text-sm font-medium">Cart</span>

              {getCartItemCount() > 0 && (
                <span className="ml-0.5 bg-amber-500 text-teal-900 text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center shadow-sm">
                  {getCartItemCount()}
                </span>
              )}
            </div>
          </button>

        </div>

        {/* Right Side */}
        <div className="hidden lg:flex items-center space-x-3">

          {/* Profile / Login Section */}
          {user ? (
            <div className="relative" ref={profileDropdownRef}>

              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 text-white/90 hover:text-amber-300 hover:bg-white/10 pl-1 pr-2.5 py-1 rounded-full transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center overflow-hidden border-2 border-white/30">
                  {user.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt="Profile"
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                </div>

                <span className="text-sm font-medium max-w-[100px] truncate">
                  {userProfile?.fullName || user.displayName || "User"}
                </span>

                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">

                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {userProfile?.fullName || user.displayName}
                    </p>

                    <p className="text-xs text-gray-500 truncate">
                      {user.email}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      navigate("/dashboard");
                      setIsProfileOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-teal-600 hover:bg-teal-50 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>

                </div>
              )}

            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-2 text-white/90 hover:text-amber-300 hover:bg-white/10 pl-1 pr-3 py-1 rounded-full transition-all duration-200"
            >
              <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center border border-white/25">
                <User className="w-4 h-4" />
              </div>

              <span className="text-sm font-medium">Sign In</span>
            </button>
          )}

          <div className="text-white text-xs border-l border-white/20 pl-3 leading-tight">
            <div className="font-semibold">
              Import & Export Experts
            </div>

            <div className="text-amber-300/80">
              Since 2017
            </div>
          </div>

        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center lg:hidden">
          <button
            className="text-white p-1.5 sm:p-2 rounded-lg hover:bg-teal-700"
            onClick={toggleMenu}
          >
            {isMenuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
          </button>
        </div>

      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 lg:hidden pointer-events-auto"
            style={{ top: "52px", zIndex: 30 }}
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(false);
            }}
          />

          {/* Menu Content */}
          <div
            className="lg:hidden mt-3 py-3 border-t border-teal-700 bg-teal-800 rounded-lg relative pointer-events-auto max-h-[75vh] overflow-y-auto"
            style={{ zIndex: 40 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col space-y-1 px-3">

              <Link
                to="/"
                className={getMobileLinkClasses("/")}
                onClick={() => setIsMenuOpen(false)}
              >
                Home
              </Link>

              <Link
                to="/products"
                className={getMobileLinkClasses("/products")}
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>

              {/* Mobile Cart */}
              <button
                onClick={() => {
                  toggleCart();
                  setIsMenuOpen(false);
                }}
                className="relative text-white hover:text-amber-300 transition-colors py-2.5 px-3 rounded-md hover:bg-teal-700 text-left"
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="text-sm font-medium">Cart</span>

                  {getCartItemCount() > 0 && (
                    <span className="ml-1 bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center">
                      {getCartItemCount()}
                    </span>
                  )}
                </div>
              </button>

              <Link
                to="/aboutUs"
                className={getMobileLinkClasses("/aboutUs")}
                onClick={() => setIsMenuOpen(false)}
              >
                About Us
              </Link>

              <Link
                to="/contact"
                className={getMobileLinkClasses("/contact")}
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </Link>

              {/* Mobile Profile / Login */}
              {user ? (
                <div className="border-t border-teal-700 mt-2 pt-2">

                  <div className="flex items-center gap-3 px-3 py-2 text-white">
                    <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center overflow-hidden">
                      {user.photoURL ? (
                        <Image
                          src={user.photoURL}
                          alt="Profile"
                          width={32}
                          height={32}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {userProfile?.fullName || user.displayName}
                      </p>

                      <p className="text-xs text-teal-200 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      navigate("/dashboard");
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-teal-200 hover:bg-teal-700 transition-colors rounded-md"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </button>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-300 hover:bg-teal-700 transition-colors rounded-md"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>

                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthModalOpen(true);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-white hover:bg-teal-700 rounded-md transition-colors"
                >
                  <User className="w-5 h-5" />
                  <span className="font-medium">
                    Sign In / Register
                  </span>
                </button>
              )}

            </div>
          </div>
        </>
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

    </nav>
  );
};

export default Navbar;