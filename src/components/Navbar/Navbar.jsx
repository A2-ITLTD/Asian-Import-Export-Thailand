"use client";

import React, { useState, useEffect, useRef } from "react";
import { FaBars, FaTimes, FaChevronDown } from "react-icons/fa";
import { ShoppingBag, User, LogOut, ChevronDown, LayoutDashboard, ShoppingCart } from "lucide-react";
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
  const navigate = useNavigate();
  const location = useLocation();
  const { getCartItemCount, toggleCart } = useCart();
  const { user, userProfile, logout } = useAuth();
  const { siteSettings } = useData();
  const branding = resolveBranding(siteSettings);
  const productsDropdownRef = useRef(null);
  const profileDropdownRef = useRef(null);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProducts = () => {
    setIsProductsOpen(!isProductsOpen);
  };

  // Close products dropdown when clicking outside
  useEffect(() => {
    if (isDashboard) return undefined;

    const handleClickOutside = (event) => {
      if (productsDropdownRef.current && !productsDropdownRef.current.contains(event.target)) {
        setIsProductsOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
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

  // Helper function to convert name to URL slug
  const nameToSlug = (name) => {
    return String(name || "")
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  };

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
            items: Array.isArray(category?.subcategories)
              ? category.subcategories
                  .filter((sub) => sub?.isActive !== false)
                  .map((sub) => String(sub?.name || "").trim())
                  .filter(Boolean)
              : [],
          }))
          .filter((category) => category.name && category.items.length > 0);

        setProductCategories(mapped);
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

  const handleProductClick = (categorySlug, subcategoryName) => {
    const subcategorySlug = nameToSlug(subcategoryName);
    const path = `/products/c/${categorySlug}/${subcategorySlug}/`;
    navigate(path);
    setIsProductsOpen(false);
    setIsMenuOpen(false);
  };

  const handleViewAllProducts = () => {
    navigate("/products");
    setIsProductsOpen(false);
    setIsMenuOpen(false);
  };

  // active link classes
  const getLinkClasses = (path) =>
    `relative text-sm font-medium px-3 py-2 rounded-full transition-all duration-200 ${
      location.pathname === path
        ? "text-amber-300 bg-white/10"
        : "text-white/90 hover:text-amber-200 hover:bg-white/10"
    }`;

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
              <p className="font-semibold tracking-tight md:text-base text-xs sm:text-sm">{branding.siteName}</p>
              <p className="md:text-xs text-[10px] sm:text-xs text-amber-400/90 font-medium">Manufacturer & Wholesaler</p>
            </div>
          </Link>
        </div>
        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center space-x-1">
          <Link to="/" className={getLinkClasses("/")}>
            Home
          </Link>

          <div className="relative" ref={productsDropdownRef}>
            <button
              onClick={toggleProducts}
              className={`text-sm font-medium flex items-center gap-1 px-3 py-2 rounded-full transition-all duration-200 ${
                location.pathname === "/products" || isProductsOpen
                  ? "text-amber-300 bg-white/10"
                  : "text-white/90 hover:text-amber-300 hover:bg-white/10"
              }`}
            >
              Products
              <FaChevronDown className={`text-xs transition-transform duration-200 ${isProductsOpen ? "rotate-180" : ""}`} />
            </button>

            {isProductsOpen && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white shadow-2xl rounded-lg p-4 w-[700px] max-w-[90vw] z-20 border border-teal-200">
                <div className="flex gap-3 flex-wrap">
                  {productCategories.length > 0 ? (
                    productCategories.map((category) => (
                      <div key={category.categorySlug} className="flex-1 min-w-[130px]">
                        <h3 className="text-sm font-bold text-teal-800 pb-1 mb-2 border-b border-teal-200 truncate" title={category.name}>
                          {category.name}
                        </h3>
                        <div className="space-y-0.5">
                          {category.items.map((item) => (
                            <button
                              key={`${category.categorySlug}-${item}`}
                              onClick={() => handleProductClick(category.categorySlug, item)}
                              className="block w-full text-left py-1 px-2 hover:bg-teal-50 rounded text-xs text-gray-700"
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="w-full text-sm text-gray-500 px-2 py-1">Loading categories...</div>
                  )}
                </div>

                {/* View All Products */}
                <div className="mt-4 pt-3 border-t border-teal-200">
                  <button
                    onClick={handleViewAllProducts}
                    className="block w-full py-1.5 px-3 bg-gradient-to-r from-teal-600 to-teal-700 text-white font-medium rounded text-xs text-center hover:from-teal-700 hover:to-teal-800"
                  >
                    View All Products
                  </button>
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

        {/* Right side text */}
        <div className="hidden lg:flex items-center space-x-3">
          {/* Profile/Login Section */}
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
                <ChevronDown className={`w-4 h-4 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {userProfile?.fullName || user.displayName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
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
            <div className="font-semibold">Import & Export Experts</div>
            <div className="text-amber-300/80">Since 2017</div>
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
            style={{ top: '52px', zIndex: 30 }}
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

              {/* Mobile Profile/Login */}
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
                      <p className="text-xs text-teal-200 truncate">{user.email}</p>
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
                  <span className="font-medium">Sign In / Register</span>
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