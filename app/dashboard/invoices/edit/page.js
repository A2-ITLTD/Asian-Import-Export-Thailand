"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import {
  getInvoiceById,
  updateInvoice,
  uploadInvoiceImage,
} from "@/services/orderFlowService";
import { fetchProduct, fetchProducts } from "@/services/catalogService";
import {
  Loader2,
  PackagePlus,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter, useSearchParams } from "next/navigation";

/* ---------- helpers ---------- */

const EMPTY_CUSTOMER = {
  name: "",
  email: "",
  phone: "",
  companyName: "",
  address: "",
  state: "",
  city: "",
  zone: "",
  zipCode: "",
  addressOptional: "",
  notes: "",
  paymentMethod: "bank",
};

const EMPTY_ITEM = {
  productId: "",
  name: "",
  title: "",
  brand: "",
  pattern: "",
  size: "",
  categoryName: "",
  ply: "",
  pricingTiers: [],
  quantity: 1,
  unitPrice: 0,
  image: "",
};

const EMPTY_INVOICE_META = {
  issueDate: new Date().toISOString().slice(0, 10),
  validityDate: "",
  paymentTerms: "",
  productionTime: "",
  portOfLoading: "",
  deliveryAddress: "",
  incoterms: "",
  bankDetails: "",
};

const BASE_PAYMENT_METHODS = [
  { value: "bank", label: "Bank Transfer" },
  { value: "credit-card", label: "Credit Card" },
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "wire-transfer", label: "Wire Transfer" },
  { value: "mobile-banking", label: "Mobile Banking" },
  { value: "custom", label: "Custom Method" },
];

const toSafeNumber = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const numeric = Number(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(numeric) ? numeric : 0;
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
};

const normalizeNonNegativeNumber = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return 0;
  const [integerPart = "", decimalPart] = cleaned.split(".");
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, "") || "0";
  const normalized = decimalPart !== undefined ? `${normalizedInteger}.${decimalPart}` : normalizedInteger;
  return toSafeNumber(normalized);
};

const normalizePositiveInteger = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "");
  const numeric = Number(cleaned || 0);
  if (!Number.isFinite(numeric) || numeric < 0) return 0;
  return numeric;
};

const toDateInputValue = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const parseMetaLine = (text, label) => {
  if (!text) return "";
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = String(text).match(new RegExp(`(?:^|\\n)${escaped}:\\s*(.+)`, "i"));
  return match?.[1]?.trim() || "";
};

const serializeInvoiceMetaToNotes = (meta) => {
  const rows = [
    ["Issue Date", meta.issueDate],
    ["Validity Date", meta.validityDate],
    ["Payment Terms", meta.paymentTerms],
    ["Production Time", meta.productionTime],
    ["Port Of Loading", meta.portOfLoading],
    ["Delivery Address", meta.deliveryAddress],
  ].filter(([, value]) => String(value || "").trim());

  if (rows.length === 0) return "";
  return rows.map(([label, value]) => `${label}: ${String(value).trim()}`).join("\n");
};

const normalizePricingTiers = (tiers = []) => {
  if (!Array.isArray(tiers)) return [];
  return tiers
    .map((tier) => {
      const minQuantity = Math.max(Math.floor(toSafeNumber(tier?.minQuantity)), 0);
      const maxQuantity = Math.max(Math.floor(toSafeNumber(tier?.maxQuantity)), 0);
      const unitPrice = toSafeNumber(tier?.pricePerTire ?? tier?.pricePerTon ?? tier?.price);
      const size = String(tier?.size || "").trim();
      return { minQuantity, maxQuantity, unitPrice, size };
    })
    .filter((tier) => tier.unitPrice > 0)
    .sort((a, b) => a.minQuantity - b.minQuantity);
};

const getSizeOptionsFromTiers = (pricingTiers = []) => {
  if (!Array.isArray(pricingTiers)) return [];
  return [...new Set(
    pricingTiers.map((tier) => String(tier?.size || "").trim()).filter(Boolean)
  )];
};

const resolveTierUnitPrice = ({ quantity, pricingTiers = [], fallbackPrice = 0 }) => {
  const qty = Math.max(Math.floor(toSafeNumber(quantity)), 0);
  const fallback = toSafeNumber(fallbackPrice);
  if (!Array.isArray(pricingTiers) || pricingTiers.length === 0 || qty <= 0) return fallback;
  const matchingTier = pricingTiers.find((tier) => {
    const min = Math.max(Math.floor(toSafeNumber(tier.minQuantity)), 0);
    const max = Math.max(Math.floor(toSafeNumber(tier.maxQuantity)), 0);
    if (max > 0) return qty >= min && qty <= max;
    return qty >= min;
  });
  return matchingTier ? toSafeNumber(matchingTier.unitPrice) : fallback;
};

const resolveItemUnitPrice = ({ quantity, pricingTiers = [], fallbackPrice = 0, selectedSize = "" }) => {
  const normalizedSize = String(selectedSize || "").trim().toLowerCase();
  if (Array.isArray(pricingTiers) && pricingTiers.length > 0 && normalizedSize) {
    const matchingSizeTier = pricingTiers.find(
      (tier) => String(tier?.size || "").trim().toLowerCase() === normalizedSize
    );
    if (matchingSizeTier?.unitPrice > 0) return toSafeNumber(matchingSizeTier.unitPrice);
  }
  return resolveTierUnitPrice({ quantity, pricingTiers, fallbackPrice });
};

const getProductUnitPrice = (product) => {
  const candidates = [
    product?.offerPrice,
    product?.price,
    product?.unitPrice,
    product?.basePrice,
    product?.mrp,
    product?.pricing?.offerPrice,
    product?.pricing?.price,
    product?.pricingTiers?.[0]?.pricePerTire,
    product?.pricingTiers?.[0]?.pricePerTon,
    product?.pricingTiers?.[0]?.price,
  ];
  for (const candidate of candidates) {
    const parsed = toSafeNumber(candidate);
    if (parsed > 0) return parsed;
  }
  return 0;
};

const getProductImage = (product) =>
  product?.image?.url || product?.image || product?.thumbnail || "";

const isVehicleAccessoryItem = (item) => {
  const categoryText = String(item?.categoryName || item?.category || "").toLowerCase();
  return categoryText.includes("vehicle parts") || categoryText.includes("accessories");
};

const formatCurrency = (value) => `$${toSafeNumber(value).toFixed(2)}`;
const displayNumericValue = (value) => {
  const numeric = toSafeNumber(value);
  return numeric === 0 ? "" : String(numeric);
};
const roundCurrency = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;

const useDebouncedValue = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

/* ---------- page ---------- */

export default function EditInvoicePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const invoiceId = searchParams.get("invoiceId") || "";
  const { userProfile } = useAuth();
  const isAdmin = normalizeRole(userProfile?.role) === "admin";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [productResults, setProductResults] = useState([]);
  const [productLoading, setProductLoading] = useState(false);
  const [paymentMethodOptions, setPaymentMethodOptions] = useState(BASE_PAYMENT_METHODS);
  const [customPaymentMethod, setCustomPaymentMethod] = useState("");
  const [vatRate, setVatRate] = useState(0);
  const [discountRate, setDiscountRate] = useState(0);
  const [shippingCost, setShippingCost] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [customerDraft, setCustomerDraft] = useState(EMPTY_CUSTOMER);
  const [invoiceMeta, setInvoiceMeta] = useState(EMPTY_INVOICE_META);
  const [editableItems, setEditableItems] = useState([]);
  const [termsAndConditions, setTermsAndConditions] = useState("");
  const [additionalMessages, setAdditionalMessages] = useState("");
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [loadError, setLoadError] = useState("");
  const debouncedSearch = useDebouncedValue(productSearch, 300);

  /* Load invoice by id */
  useEffect(() => {
    if (!invoiceId) {
      setLoadError("Missing invoiceId in URL.");
      setLoading(false);
      return;
    }
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const data = await getInvoiceById(invoiceId);
        if (cancelled) return;
        const inv = data.invoice;
        if (!inv) throw new Error("Invoice not found");

        setInvoiceNumber(inv.invoiceNumber || "");

        setEditableItems(
          (inv.items || []).map((item) => ({
            productId: item.productId || "",
            name: item.name || "",
            title: item.title || "",
            brand: item.brand || "",
            pattern: item.pattern || "",
            size: item.size || "",
            categoryName: item.categoryName || "",
            ply: item.ply || "",
            pricingTiers: [],
            quantity: normalizePositiveInteger(item.quantity || 1),
            unitPrice: toSafeNumber(item.unitPrice || 0),
            image: item.image || "",
          }))
        );

        setCustomerDraft({
          ...EMPTY_CUSTOMER,
          ...(inv.customer || {}),
          paymentMethod: inv.customer?.paymentMethod || "bank",
        });

        setPaidAmount(Number(inv.paidAmount || 0));
        setVatRate(Number(inv.vatRate || 0));
        setDiscountRate(Number(inv.discountRate || 0));
        setShippingCost(Number(inv.shippingCost || 0));
        setTermsAndConditions(inv.termsAndConditions || "");
        setAdditionalMessages(
          String(inv.additionalMessages || "")
            .replace(/^Incoterms:.*$/gim, "")
            .trim()
        );

        setInvoiceMeta({
          issueDate:
            parseMetaLine(inv.notes, "Issue Date") ||
            toDateInputValue(inv.issuedAt || inv.createdAt),
          validityDate: parseMetaLine(inv.notes, "Validity Date"),
          paymentTerms: parseMetaLine(inv.notes, "Payment Terms"),
          productionTime: parseMetaLine(inv.notes, "Production Time"),
          portOfLoading: parseMetaLine(inv.notes, "Port Of Loading"),
          deliveryAddress: parseMetaLine(inv.notes, "Delivery Address"),
          incoterms: parseMetaLine(inv.additionalMessages, "Incoterms") || "",
          bankDetails: inv.bankDetails || "",
        });

        // Hydrate pricing tiers for products so size/qty can recompute unit prices
        const withTiers = await Promise.all(
          (inv.items || []).map(async (item, idx) => {
            if (!item.productId) return null;
            try {
              const prod = await fetchProduct(item.productId);
              return { idx, tiers: normalizePricingTiers(prod?.product?.pricingTiers || []) };
            } catch {
              return null;
            }
          })
        );
        if (cancelled) return;
        const tierMap = new Map();
        withTiers.filter(Boolean).forEach(({ idx, tiers }) => tierMap.set(idx, tiers));
        if (tierMap.size > 0) {
          setEditableItems((prev) =>
            prev.map((item, idx) =>
              tierMap.has(idx) ? { ...item, pricingTiers: tierMap.get(idx) } : item
            )
          );
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message || "Failed to load invoice");
          toast.error(error.message || "Failed to load invoice");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [invoiceId, isAdmin]);

  /* Product search */
  useEffect(() => {
    if (!isAdmin) return;
    const loadProducts = async () => {
      try {
        setProductLoading(true);
        const result = await fetchProducts({ search: debouncedSearch, limit: 3, page: 1, sort: "newest" });
        setProductResults(result.products || []);
      } catch (error) {
        toast.error(error.message || "Failed to load products");
      } finally {
        setProductLoading(false);
      }
    };
    loadProducts();
  }, [debouncedSearch, isAdmin]);

  /* Derived totals */
  const productSubtotal = useMemo(
    () =>
      editableItems.reduce(
        (sum, item) => sum + Math.max(Number(item.quantity || 0) * Number(item.unitPrice || 0), 0),
        0
      ),
    [editableItems]
  );
  const vatAmount = useMemo(() => roundCurrency((productSubtotal * Number(vatRate || 0)) / 100), [productSubtotal, vatRate]);
  const discountAmount = useMemo(
    () => roundCurrency((productSubtotal * Number(discountRate || 0)) / 100),
    [productSubtotal, discountRate]
  );
  const subtotal = useMemo(
    () => roundCurrency(Math.max(productSubtotal + vatAmount - discountAmount + Number(shippingCost || 0), 0)),
    [productSubtotal, vatAmount, discountAmount, shippingCost]
  );
  const balanceDue = useMemo(() => Math.max(subtotal - Number(paidAmount || 0), 0), [subtotal, paidAmount]);
  const customPaymentMethodOptions = useMemo(
    () => paymentMethodOptions.filter((option) => option.value !== "custom"),
    [paymentMethodOptions]
  );

  /* Handlers */
  const updateItem = (index, key, value) => {
    setEditableItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index
          ? (() => {
              if (key === "quantity") {
                const normalizedQty = normalizePositiveInteger(value);
                const autoUnitPrice = resolveItemUnitPrice({
                  quantity: normalizedQty,
                  pricingTiers: item.pricingTiers,
                  fallbackPrice: item.unitPrice,
                  selectedSize: item.size,
                });
                return { ...item, quantity: normalizedQty, unitPrice: autoUnitPrice };
              }
              if (key === "size") {
                const nextSize = String(value || "");
                const autoUnitPrice = resolveItemUnitPrice({
                  quantity: item.quantity,
                  pricingTiers: item.pricingTiers,
                  fallbackPrice: item.unitPrice,
                  selectedSize: nextSize,
                });
                return { ...item, size: nextSize, unitPrice: autoUnitPrice };
              }
              return {
                ...item,
                [key]: key === "unitPrice" ? normalizeNonNegativeNumber(value) : value,
              };
            })()
          : item
      )
    );
  };

  const addProduct = (product) => {
    if (!product) return;
    const productTiers = normalizePricingTiers(product.pricingTiers || []);
    const sizeOptions = getSizeOptionsFromTiers(productTiers);
    const defaultSize =
      sizeOptions[0] ||
      String(product?.keyAttributes?.Size || product?.keyAttributes?.size || "").trim();
    const unitPrice = resolveItemUnitPrice({
      quantity: 1,
      pricingTiers: productTiers,
      fallbackPrice: getProductUnitPrice(product),
      selectedSize: defaultSize,
    });
    const image = getProductImage(product);

    setEditableItems((prev) => {
      const existingIndex = prev.findIndex((item) => String(item.productId) === String(product.id));
      if (existingIndex >= 0) {
        return prev.map((item, index) =>
          index === existingIndex
            ? (() => {
                const nextQuantity = Number(item.quantity || 0) + 1;
                const nextUnitPrice = resolveItemUnitPrice({
                  quantity: nextQuantity,
                  pricingTiers: item.pricingTiers,
                  fallbackPrice: item.unitPrice,
                  selectedSize: item.size,
                });
                return { ...item, quantity: nextQuantity, unitPrice: nextUnitPrice };
              })()
            : item
        );
      }
      return [
        ...prev,
        {
          productId: String(product.id),
          name: product.name || "Product",
          title: product.name || product.title || "",
          brand: product.brand || "",
          pattern: product.pattern || "",
          size: defaultSize,
          categoryName: product.categoryName || product.mainCategory || "",
          ply: String(product?.keyAttributes?.ply || ""),
          pricingTiers: productTiers,
          quantity: 1,
          unitPrice,
          image,
        },
      ];
    });
  };

  const removeItem = (index) => {
    setEditableItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCustomer = (key, value) => {
    setCustomerDraft((prev) => (key === "state" ? { ...prev, state: value, zone: value } : { ...prev, [key]: value }));
  };

  const updateInvoiceMeta = (key, value) =>
    setInvoiceMeta((prev) => ({ ...prev, [key]: value }));

  const handleNumericInputChange = (setter) => (event) =>
    setter(normalizeNonNegativeNumber(event.target.value));

  const uploadItemImage = async (index, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    try {
      setUploadingIndex(index);
      const { url } = await uploadInvoiceImage(file);
      updateItem(index, "image", url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error.message || "Failed to upload image");
    } finally {
      setUploadingIndex(null);
    }
  };

  const addCustomPaymentMethod = () => {
    const trimmed = customPaymentMethod.trim();
    if (!trimmed) {
      toast.error("Enter a custom payment method");
      return;
    }
    const normalizedValue = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setPaymentMethodOptions((prev) => {
      if (prev.some((option) => option.value === normalizedValue)) return prev;
      return [...prev.slice(0, -1), { value: normalizedValue, label: trimmed }, prev[prev.length - 1]];
    });
    updateCustomer("paymentMethod", normalizedValue);
    setCustomPaymentMethod("");
  };

  const updatePaymentMethod = (value) => {
    if (value === "custom") {
      updateCustomer("paymentMethod", "");
      return;
    }
    updateCustomer("paymentMethod", value);
  };

  const onSave = async () => {
    if (!invoiceId) {
      toast.error("Missing invoiceId");
      return;
    }
    if (editableItems.length === 0) {
      toast.error("At least one invoice item is required");
      return;
    }
    if (editableItems.some((item) => Number(item.quantity || 0) <= 0)) {
      toast.error("Each invoice item must have quantity greater than 0");
      return;
    }
    if (!invoiceNumber.trim()) {
      toast.error("Invoice number is required");
      return;
    }

    const requiredCustomerFields = ["name", "email", "phone", "address", "state", "city", "zipCode", "zone"];
    for (const field of requiredCustomerFields) {
      if (!String(customerDraft[field] || "").trim()) {
        toast.error(`Please fill customer ${field}`);
        return;
      }
    }

    try {
      setSaving(true);
      const composedNotes = serializeInvoiceMetaToNotes(invoiceMeta);
      const composedTerms = String(termsAndConditions || "").trim();
      const composedAdditional = [
        additionalMessages,
        invoiceMeta.incoterms ? `Incoterms: ${invoiceMeta.incoterms}` : "",
      ]
        .filter((part) => String(part || "").trim())
        .join("\n\n");

      await updateInvoice(invoiceId, {
        invoiceNumber: invoiceNumber.trim(),
        items: editableItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          title: item.title,
          brand: item.brand,
          pattern: item.pattern,
          size: item.size,
          ply: item.ply,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          image: item.image,
          discount: 0,
        })),
        customer: {
          ...customerDraft,
          paymentMethod: customerDraft.paymentMethod || "bank",
        },
        paidAmount: Number(paidAmount || 0),
        vatRate: Number(vatRate || 0),
        discountRate: Number(discountRate || 0),
        shippingCost: Number(shippingCost || 0),
        notes: composedNotes,
        termsAndConditions: composedTerms,
        bankDetails: String(invoiceMeta.bankDetails || "").trim(),
        additionalMessages: composedAdditional,
      });

      toast.success("Invoice updated");
      router.push("/dashboard/invoices");
    } catch (error) {
      toast.error(error.message || "Failed to update invoice");
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">
          Only admin can edit invoices.
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">
          Loading invoice...
        </div>
      </DashboardLayout>
    );
  }

  if (loadError) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <div className="rounded-2xl bg-rose-50 p-6 text-rose-700 shadow-sm ring-1 ring-rose-200">
            {loadError}
          </div>
          <button
            onClick={() => router.push("/dashboard/invoices")}
            className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Back to invoices
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 [&_input]:bg-white [&_input]:text-slate-900 [&_input]:placeholder:text-slate-400 [&_select]:bg-white [&_select]:text-slate-900 [&_textarea]:bg-white [&_textarea]:text-slate-900 [&_textarea]:placeholder:text-slate-400">
        <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Invoice edit</p>
              <h1 className="mt-2 text-3xl font-semibold text-slate-900 md:text-4xl">Edit Invoice</h1>
              <p className="mt-2 text-sm text-slate-600 md:text-base">
                Update items, customer, and totals. Changes replace the existing invoice and re-generate the PDF on download.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => router.push("/dashboard/invoices")}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-slate-700">Invoice number</span>
              <input
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Invoice details</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="font-medium text-slate-700">Issue date</span>
                <input
                  type="date"
                  value={invoiceMeta.issueDate}
                  onChange={(e) => updateInvoiceMeta("issueDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium text-slate-700">Validity date</span>
                <input
                  type="date"
                  value={invoiceMeta.validityDate}
                  onChange={(e) => updateInvoiceMeta("validityDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
              <label className="space-y-1 text-sm sm:col-span-2">
                <span className="font-medium text-slate-700">Payment terms</span>
                <input
                  value={invoiceMeta.paymentTerms}
                  onChange={(e) => updateInvoiceMeta("paymentTerms", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium text-slate-700">Production time</span>
                <input
                  value={invoiceMeta.productionTime}
                  onChange={(e) => updateInvoiceMeta("productionTime", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="font-medium text-slate-700">Port of loading</span>
                <input
                  value={invoiceMeta.portOfLoading}
                  onChange={(e) => updateInvoiceMeta("portOfLoading", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
              <label className="space-y-1 text-sm sm:col-span-2">
                <span className="font-medium text-slate-700">Delivery address</span>
                <input
                  value={invoiceMeta.deliveryAddress}
                  onChange={(e) => updateInvoiceMeta("deliveryAddress", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-slate-900 outline-none focus:border-teal-500"
                />
              </label>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Buyer details</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Name</span><input value={customerDraft.name} onChange={(e) => updateCustomer("name", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Company</span><input value={customerDraft.companyName} onChange={(e) => updateCustomer("companyName", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Email</span><input value={customerDraft.email} onChange={(e) => updateCustomer("email", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Phone</span><input value={customerDraft.phone} onChange={(e) => updateCustomer("phone", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">State</span><input value={customerDraft.state} onChange={(e) => updateCustomer("state", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">City</span><input value={customerDraft.city} onChange={(e) => updateCustomer("city", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Postal code</span><input value={customerDraft.zipCode} onChange={(e) => updateCustomer("zipCode", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
              <label className="space-y-1 text-sm"><span className="font-medium text-slate-700">Street address</span><input value={customerDraft.address} onChange={(e) => updateCustomer("address", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2.3fr)_minmax(280px,0.9fr)]">
          <div className="flex min-h-[24rem] flex-col rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Invoice products</h3>
                <p className="text-sm text-slate-600">Edit items, add new products, or remove entries.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditableItems((prev) => [...prev, { ...EMPTY_ITEM }])}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <PackagePlus className="h-4 w-4" /> Add new item
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1">
              {editableItems.map((item, index) => {
                const imageUrl = item.image || "";
                const sizeOptions = getSizeOptionsFromTiers(item.pricingTiers);
                return (
                  <div key={`${item.productId || "item"}-${index}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {imageUrl ? (
                            <img src={imageUrl} alt={item.title || item.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-400"><PackagePlus className="h-5 w-5" /></div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{item.title || item.name || "Invoice item"}</p>
                          <p className="truncate text-xs text-slate-500">{item.brand || item.categoryName || "Product"}</p>
                          <p className="mt-1 text-sm font-semibold text-teal-700">{formatCurrency(Math.max(Number(item.quantity || 0) * Number(item.unitPrice || 0), 0))}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Product name</span><input value={item.name} onChange={(e) => updateItem(index, "name", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Title</span><input value={item.title || ""} onChange={(e) => updateItem(index, "title", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Brand</span><input value={item.brand || ""} onChange={(e) => updateItem(index, "brand", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Pattern</span><input value={item.pattern || ""} onChange={(e) => updateItem(index, "pattern", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>

                      <label className="min-w-0 space-y-1 text-sm">
                        <span className="block font-medium text-slate-700">Size</span>
                        {sizeOptions.length > 0 ? (
                          <select value={item.size || ""} onChange={(e) => updateItem(index, "size", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                            <option value="">Select size</option>
                            {sizeOptions.map((sizeOption) => <option key={sizeOption} value={sizeOption}>{sizeOption}</option>)}
                          </select>
                        ) : (
                          <input value={item.size || ""} onChange={(e) => updateItem(index, "size", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                        )}
                      </label>

                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Quantity</span><input type="number" min="0" value={displayNumericValue(item.quantity)} onChange={(e) => updateItem(index, "quantity", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>

                      {isVehicleAccessoryItem(item) && (
                        <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Ply</span><input value={item.ply || ""} onChange={(e) => updateItem(index, "ply", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>
                      )}

                      <label className="min-w-0 space-y-1 text-sm"><span className="block font-medium text-slate-700">Unit price</span><input type="number" min="0" value={displayNumericValue(item.unitPrice)} onChange={(e) => updateItem(index, "unitPrice", e.target.value)} className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></label>

                      <label className="min-w-0 space-y-1 text-sm lg:col-span-2">
                        <span className="block font-medium text-slate-700">Item image {uploadingIndex === index ? "(uploading...)" : ""}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={uploadingIndex === index}
                          onChange={(e) => { uploadItemImage(index, e.target.files?.[0]); e.target.value = ""; }}
                          className="w-full min-w-0 rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-slate-900 file:px-2 file:py-1.5 file:text-xs file:font-semibold file:text-white disabled:opacity-50"
                        />
                      </label>

                      <div className="flex min-w-0 items-center justify-between rounded-xl border border-teal-100 bg-teal-50 px-3 py-2.5 text-sm sm:col-span-2 lg:col-span-1">
                        <span className="font-medium text-slate-600">Line total</span>
                        <span className="font-semibold text-teal-700">{formatCurrency(Math.max(Number(item.quantity || 0) * Number(item.unitPrice || 0), 0))}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex min-h-[24rem] min-w-0 w-full flex-col rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
            <h3 className="text-lg font-semibold text-slate-900">Add products</h3>
            <label className="mt-3 flex min-w-0 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 focus-within:border-teal-500">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search existing products" className="min-w-0 w-full flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400" />
            </label>

            <div className="mt-4 min-h-[12rem] min-w-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden rounded-2xl border border-slate-200 bg-slate-50/50 p-3">
              {productLoading ? (
                <div className="flex items-center justify-center py-8 text-teal-600"><Loader2 className="h-5 w-5 animate-spin" /></div>
              ) : productResults.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No products found.</p>
              ) : (
                productResults.map((product) => {
                  const imageUrl = getProductImage(product);
                  const unitPrice = getProductUnitPrice(product);
                  return (
                    <div key={product.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                        {imageUrl ? (
                          <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-400"><PackagePlus className="h-5 w-5" /></div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900" title={product.name}>{product.name}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">{product.categoryName || "Catalog product"}</p>
                        <div className="mt-2 flex min-w-0 items-center justify-between gap-2">
                          <p className="min-w-0 truncate text-xs font-semibold text-slate-800">{formatCurrency(unitPrice)}</p>
                          <button type="button" onClick={() => addProduct(product)} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-slate-800">
                            <Plus className="h-3 w-3" /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="h-full rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Calculation</h3>
            <div className="mt-4 grid gap-3 text-sm text-slate-700">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span>Product subtotal</span>
                <span className="font-semibold text-slate-900">{formatCurrency(productSubtotal)}</span>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
                <span>VAT %</span>
                <input type="number" min="0" value={displayNumericValue(vatRate)} onChange={handleNumericInputChange(setVatRate)} className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-right" />
              </label>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span>VAT amount</span>
                <span className="font-semibold text-slate-900">{formatCurrency(vatAmount)}</span>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
                <span>Discount %</span>
                <input type="number" min="0" value={displayNumericValue(discountRate)} onChange={handleNumericInputChange(setDiscountRate)} className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-right" />
              </label>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span>Discount amount</span>
                <span className="font-semibold text-slate-900">{formatCurrency(discountAmount)}</span>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
                <span>Shipping cost</span>
                <input type="number" min="0" value={displayNumericValue(shippingCost)} onChange={handleNumericInputChange(setShippingCost)} className="w-32 rounded-lg border border-slate-200 px-3 py-2 text-right" />
              </label>
              <div className="flex items-center justify-between rounded-2xl bg-slate-950 px-4 py-4 text-white">
                <span className="font-medium">Subtotal</span>
                <span className="text-xl font-semibold">{formatCurrency(subtotal)}</span>
              </div>
            </div>
          </div>

          <div className="h-full rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-900">Payment details</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span>Total</span>
                <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
                <span>Amount paid</span>
                <input type="number" min="0" value={displayNumericValue(paidAmount)} onChange={handleNumericInputChange(setPaidAmount)} className="w-32 rounded-lg border border-slate-200 px-3 py-2 text-right" />
              </label>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span>Balance due</span>
                <span className="font-semibold text-slate-900">{formatCurrency(balanceDue)}</span>
              </div>

              <div className="mt-5 space-y-2">
                <label className="block text-sm font-medium text-slate-700">Payment method</label>
                <div className="flex flex-wrap gap-3">
                  <select
                    value={customerDraft.paymentMethod}
                    onChange={(e) => updatePaymentMethod(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    {customPaymentMethodOptions.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                    <option value="custom">Custom Method</option>
                  </select>
                  <input value={customPaymentMethod} onChange={(e) => setCustomPaymentMethod(e.target.value)} placeholder="Add new method" className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3" />
                  <button type="button" onClick={addCustomPaymentMethod} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800">
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Invoice terms and notes</h3>
          <div className="mt-4 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Incoterms
              <input value={invoiceMeta.incoterms} onChange={(e) => updateInvoiceMeta("incoterms", e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Bank details
              <textarea rows={3} value={invoiceMeta.bankDetails} onChange={(e) => updateInvoiceMeta("bankDetails", e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Customer note
              <textarea rows={3} value={customerDraft.notes} onChange={(e) => updateCustomer("notes", e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Terms and conditions
              <textarea rows={4} value={termsAndConditions} onChange={(e) => setTermsAndConditions(e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Additional message
              <textarea rows={3} value={additionalMessages} onChange={(e) => setAdditionalMessages(e.target.value)} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3" />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/dashboard/invoices")}
            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}