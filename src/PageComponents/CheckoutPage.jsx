"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ShoppingCart, CreditCard, Building2, Loader2, LogIn } from "lucide-react";
import toast from "react-hot-toast";
import AuthModal from "@/components/Auth/AuthModal";
import { normalizeRole } from "@/config/dashboardRoutes";
import { placeOrderInquiry } from "@/services/orderFlowService";
import { US_STATES, findStateByNameOrCode } from "@/lib/usStates";
import { getUsCitiesByState, getUsZipCodesByCity } from "@/services/addressService";

const CheckoutPage = () => {
  const router = useRouter();
  const { cart, getCartTotal, clearCart, calculateItemPrice } = useCart();
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [stateSuggestions, setStateSuggestions] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [zipOptions, setZipOptions] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingZipCodes, setLoadingZipCodes] = useState(false);
  const [addressLookupError, setAddressLookupError] = useState("");
  const [postalCodeError, setPostalCodeError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    state: "",
    city: "",
    zone: "",
    postalCode: "",
    notes: "",
    paymentMethod: "credit-card",
  });

  useEffect(() => {
    if (!user?.email) return;

    setFormData((prev) => ({
      ...prev,
      email: user.email,
      name: prev.name || userProfile?.fullName || "",
    }));
  }, [user?.email, userProfile?.fullName]);

  const parseNumber = (value) => {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : 0;
    }

    if (typeof value === "string") {
      const parsed = Number(value.replace(/[^0-9.-]/g, ""));
      return Number.isFinite(parsed) ? parsed : 0;
    }

    return 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // --- Phone: only digits, leading +, spaces, dashes, parentheses allowed ---
    if (name === "phone") {
      const sanitized = value
        .replace(/[^\d+\s\-().]/g, "") // strip letters & invalid symbols
        .replace(/(?!^)\+/g, "");       // + only allowed at start
      setFormData((prev) => ({ ...prev, phone: sanitized }));
      return;
    }

    // --- Postal code: digits only ---
    if (name === "postalCode") {
      const sanitized = value.replace(/\D/g, "");
      setPostalCodeError("");
      setFormData((prev) => ({ ...prev, postalCode: sanitized }));
      return;
    }

    // --- Email: validate format in real-time ---
    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value.length === 0) {
        setEmailError("");
      } else if (!emailRegex.test(value)) {
        setEmailError("Please enter a valid email address (e.g. you@example.com)");
      } else {
        setEmailError("");
      }
      setFormData((prev) => ({ ...prev, email: value }));
      return;
    }

    if (name === "state") {
      const query = String(value || "").trim().toLowerCase();
      const suggestions = query
        ? US_STATES.filter(
            (state) =>
              state.name.toLowerCase().includes(query) ||
              state.abbreviation.toLowerCase().includes(query)
          ).slice(0, 8)
        : [];
      setStateSuggestions(suggestions);
    }

    setFormData((prev) => {
      const next = { ...prev, [name]: value };

      if (name === "state") {
        next.zone = value;
        next.city = "";
        next.postalCode = "";
      }

      if (name === "city") {
        next.postalCode = "";
      }

      return next;
    });
  };

  const handleSelectState = (stateName) => {
    setFormData((prev) => ({
      ...prev,
      state: stateName,
      zone: stateName,
      city: "",
      postalCode: "",
    }));
    setStateSuggestions([]);
  };

  const handleSelectCity = (cityName) => {
    setFormData((prev) => ({
      ...prev,
      city: cityName,
      postalCode: "",
    }));
    setCitySuggestions([]);
  };

  useEffect(() => {
    const selectedState = findStateByNameOrCode(formData.state);
    const stateAbbreviation = selectedState?.abbreviation;

    if (!stateAbbreviation) {
      setAvailableCities([]);
      setCitySuggestions([]);
      setZipOptions([]);
      setLoadingCities(false);
      return;
    }

    const loadCities = async () => {
      setLoadingCities(true);
      setAddressLookupError("");
      try {
        const cities = await getUsCitiesByState(stateAbbreviation);
        setAvailableCities(cities);
        setCitySuggestions(cities.slice(0, 50));
      } catch (error) {
        console.error("City lookup error:", error);
        setAvailableCities([]);
        setCitySuggestions([]);
        setZipOptions([]);
        setAddressLookupError("Unable to load city suggestions for selected state.");
      } finally {
        setLoadingCities(false);
      }
    };

    loadCities();
  }, [formData.state]);

  useEffect(() => {
    const query = formData.city.trim().toLowerCase();
    const filtered = query
      ? availableCities.filter((city) => city.toLowerCase().includes(query)).slice(0, 50)
      : availableCities.slice(0, 50);

    setCitySuggestions(filtered);
  }, [formData.city, availableCities]);

  useEffect(() => {
    const selectedState = findStateByNameOrCode(formData.state);
    const stateAbbreviation = selectedState?.abbreviation;
    const city = formData.city.trim();

    if (!stateAbbreviation || !city) {
      setZipOptions([]);
      setLoadingZipCodes(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingZipCodes(true);
      setAddressLookupError("");
      try {
        const zips = await getUsZipCodesByCity(stateAbbreviation, city);
        setZipOptions(zips);
        if (zips.length === 0) {
          setAddressLookupError(
            "No postal code suggestions available for the selected city. You may enter postal code manually."
          );
        }
      } catch (error) {
        console.error("Zip lookup error:", error);
        setZipOptions([]);
        setAddressLookupError("Unable to load postal code suggestions.");
      } finally {
        setLoadingZipCodes(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [formData.state, formData.city]);

  const validateForm = () => {
    const required = [
      "name",
      "phone",
      "email",
      "address",
      "state",
      "city",
      "postalCode",
    ];

    for (const field of required) {
      if (!formData[field].trim()) {
        toast.error(
          `Please fill in ${field.replace(/([A-Z])/g, " $1").toLowerCase()}`
        );
        return false;
      }
    }

    if (
      zipOptions.length > 0 &&
      formData.postalCode.trim() &&
      !zipOptions.includes(formData.postalCode.trim())
    ) {
      toast.error(
        "Please select a valid postal code from the suggestions for the selected city."
      );
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    // Phone validation — must have at least 7 digits
    const digitsOnly = formData.phone.replace(/\D/g, "");
    if (digitsOnly.length < 7) {
      toast.error("Please enter a valid phone number (at least 7 digits)");
      return false;
    }

    return true;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    // Guest checkout is allowed. Only logged-in staff accounts are blocked from
    // ordering; guests (no account) and customers can both place an order.
    if (user) {
      const currentRole = normalizeRole(userProfile?.role);
      if (currentRole !== "customer") {
        toast.error("Admin/Moderator accounts cannot place an order.");
        router.push("/dashboard");
        return;
      }
    }

    if (!validateForm()) return;

    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setLoading(true);

    try {
      const normalizedItems = cart.map((item) => {
        const quantity = Number(item.quantity || 1);
        const lineTotal = Number(calculateItemPrice(item) || 0);
        const unitPrice = quantity > 0 ? lineTotal / quantity : 0;
        const regularUnitPrice = parseNumber(item.price);
        const grossLineTotal = regularUnitPrice > 0 ? regularUnitPrice * quantity : lineTotal;
        const discount = Math.max(grossLineTotal - lineTotal, 0);

        return {
          id: item.id,
          productId: item.id,
          name: item.name,
          title: item.title || item.name,
          image: item.image,
          quantity,
          unitPrice,
          discount,
          lineTotal,
        };
      });

      // Create persisted inquiry that staff can process in dashboard.
      const orderData = {
        customer: formData,
        items: normalizedItems,
        paymentMethod: formData.paymentMethod,
      };

      const successSnapshot = {
        items: normalizedItems,
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          state: formData.state,
          city: formData.city,
          zone: formData.zone,
          postalCode: formData.postalCode,
          notes: formData.notes,
        },
        paymentMethod: formData.paymentMethod,
        total: normalizedItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0),
        placedAt: new Date().toISOString(),
      };
      try {
        sessionStorage.setItem(
          "orderSuccessSnapshot",
          JSON.stringify(successSnapshot)
        );
      } catch (error) {
        console.error("Failed to save order snapshot:", error);
      }

      await placeOrderInquiry(orderData);

      toast.success("Inquiry sent successfully. Our team will contact and confirm very shortly!");
      clearCart();
      // Logged-in customers can track the inquiry in their dashboard; guests are
      // taken to a confirmation page since they have no account to view it in.
      // router.push(user ? "/dashboard/my-inquiries" : "/order-success");
      router.push("/order-success");
    } catch (error) {
      console.error("Order error:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            Your cart is empty
          </h2>
          <button
            onClick={() => router.push("/products")}
            className="mt-4 bg-teal-600 text-white px-6 py-2 rounded-sm hover:bg-teal-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-yellow-600 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Customer Information Form */}
          <div className="lg:col-span-2">
            {/* Guest checkout notice: ordering works without an account, but
                logging in unlocks order tracking and invoices. */}
            {!user && (
              <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <LogIn className="h-4 w-4 flex-shrink-0 text-teal-600" />
                    <p className="text-sm text-teal-800">
                      <span className="font-semibold">Ordering as a guest — no account required.</span>{" "}
                      Log in to track orders and access invoices anytime.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="ml-auto inline-flex items-center gap-2 rounded-md bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                  >
                    <LogIn className="h-4 w-4" />
                    Log in / Sign up
                  </button>
                </div>
              </div>
            )}
            <form
              onSubmit={handlePlaceOrder}
              className="bg-white rounded-lg shadow-md p-6"
            >
              <h2 className="text-xl font-semibold mb-6 text-teal-600">
                Customer Information
              </h2>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-600 focus:border-transparent bg-white text-gray-900"
                    required
                  />
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      readOnly={Boolean(user?.email)}
                      autoComplete="email"
                      inputMode="email"
                      placeholder="you@example.com"
                      className={`w-full px-4 py-2 border rounded-md focus:ring-2 focus:border-transparent bg-white text-gray-900 transition-colors ${
                        emailError
                          ? "border-red-500 focus:ring-red-400"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                      required
                    />
                    {emailError ? (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <span>⚠</span> {emailError}
                      </p>
                    ) : user?.email ? (
                      <p className="mt-1 text-xs text-gray-500">
                        Inquiry and invoice emails are sent to your login email.
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-500">
                        We'll send your order confirmation and invoice to this email.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Whatsapp Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="+1 234 567 8900"
                      pattern="[\d\+\-\(\)\s]{7,20}"
                      minLength={7}
                      maxLength={20}
                      title="Enter a valid phone number (digits, +, -, spaces allowed)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                      required
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      Digits, +, spaces and dashes only (e.g. +1 234 567 8900)
                    </p>
                  </div>
                </div>

                {/* State / City and Postal Code / Street Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="Start typing a state"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                      required
                      autoComplete="off"
                    />
                    {stateSuggestions.length > 0 && (
                      <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-gray-200 bg-cyan-100 shadow-lg">
                        {stateSuggestions.slice(0, 8).map((state) => (
                          <button
                            type="button"
                            key={state.abbreviation}
                            onClick={() => handleSelectState(state.name)}
                            className="w-full text-left px-4 py-2 hover:bg-teal-50 text-cyan-950"
                          >
                            {state.name} ({state.abbreviation})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City / Zone *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder={loadingCities ? "Loading cities..." : "Select city after state"}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                      required
                      autoComplete="off"
                    />
                    {citySuggestions.length > 0 && formData.city.trim() !== "" && (
                      <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-gray-200 bg-cyan-100 shadow-lg">
                        {citySuggestions.slice(0, 8).map((city) => (
                          <button
                            type="button"
                            key={city}
                            onClick={() => handleSelectCity(city)}
                            className="w-full text-left px-4 py-2 hover:bg-teal-50 text-cyan-950"
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Postal Code *
                    </label>
                    <input
                      list="postal-code-options"
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      onBlur={() => {
                        if (
                          zipOptions.length > 0 &&
                          formData.postalCode.trim() &&
                          !zipOptions.includes(formData.postalCode.trim())
                        ) {
                          setPostalCodeError(
                            "Please select a valid postal code from the suggestions for the selected city."
                          );
                        } else {
                          setPostalCodeError("");
                        }
                      }}
                      placeholder={
                        zipOptions.length > 0
                          ? "Select postal code"
                          : loadingZipCodes
                          ? "Loading postal codes..."
                          : "Enter postal code"
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                      required
                    />
                    <datalist id="postal-code-options">
                      {zipOptions.map((zip) => (
                        <option key={zip} value={zip} />
                      ))}
                    </datalist>
                    {postalCodeError ? (
                      <p className="mt-1 text-xs text-red-600">{postalCodeError}</p>
                    ) : addressLookupError ? (
                      <p className="mt-1 text-xs text-red-600">{addressLookupError}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                      required
                    />
                  </div>
                </div>
                <input type="hidden" name="zone" value={formData.zone} />

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                    placeholder="Any special instructions(size, weight, quantity) or any requests..."
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Payment Method *
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center p-4 border-2 rounded-md cursor-pointer hover:bg-gray-50 transition-colors bg-white">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="credit-card"
                        checked={formData.paymentMethod === "credit-card"}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600"
                      />
                      <CreditCard className="w-5 h-5 ml-3 mr-2 text-gray-600" />
                      <span className="font-medium text-gray-900">
                        Pay with Credit Card
                      </span>
                    </label>
                    <label className="flex items-center p-4 border-2 rounded-md cursor-pointer hover:bg-gray-50 transition-colors bg-white">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank"
                        checked={formData.paymentMethod === "bank"}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600"
                      />
                      <Building2 className="w-5 h-5 ml-3 mr-2 text-gray-600" />
                      <span className="font-medium text-gray-900">
                        Pay with Bank Transfer
                      </span>
                    </label>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Note: Payment details will be provided via email after order
                    confirmation.
                  </p>
                </div>
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-4 text-teal-600">
                Order Summary
              </h2>

              {/* Cart Items */}
              <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-3 border-b">
                    <div className="relative w-14 h-14 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name || "Product"}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium line-clamp-2 text-gray-900">
                        {item.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity}
                      </p>
                      <p className="text-sm text-gray-500">
                        Price: ${(calculateItemPrice(item) / item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal:</span>
                  <span>${getCartTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t-2">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-blue-600">
                    ${getCartTotal().toFixed(2)} USD
                  </span>
                </div>
              </div>

              {/* Send Inquiry Button */}
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-gradient-to-r from-teal-600 to-teal-700 text-white py-3 px-4 rounded-md font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Send Inquiry"
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By sending your inquiry, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        redirectAfterAuth={(authResult) => {
          const loggedRole = normalizeRole(authResult?.profile?.role || "customer");

          if (loggedRole === "admin" || loggedRole === "moderator") {
            toast.error("Admin/Moderator cannot place order. Redirecting to dashboard.");
            router.push("/dashboard");
            return;
          }

          toast.success("You are now logged in. Your order will be linked to your account.");
        }}
      />
    </div>
  );
};

export default CheckoutPage;
