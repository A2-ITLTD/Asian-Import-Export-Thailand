// "use client";

// import { useEffect, useMemo, useState } from "react";
// import DashboardLayout from "@/components/Dashboard/DashboardLayout";
// import DashboardPageHeader from "@/components/Dashboard/DashboardPageHeader";
// import { useAuth } from "@/context/AuthContext";
// import { normalizeRole } from "@/config/dashboardRoutes";
// import { deleteInquiry, getAllInquiries } from "@/services/orderFlowService";
// import { CalendarDays, ChevronDown, ChevronRight, Eye, FileText, Package, Trash2, X } from "lucide-react";
// import toast from "react-hot-toast";
// import Link from "next/link";

// const statusLabel = {
//   in_process: "In Process",
//   invoice_sent: "Invoice Sent",
//   cancelled: "Cancelled",
// };

// const monthOptions = [
//   { value: 1, label: "January" },
//   { value: 2, label: "February" },
//   { value: 3, label: "March" },
//   { value: 4, label: "April" },
//   { value: 5, label: "May" },
//   { value: 6, label: "June" },
//   { value: 7, label: "July" },
//   { value: 8, label: "August" },
//   { value: 9, label: "September" },
//   { value: 10, label: "October" },
//   { value: 11, label: "November" },
//   { value: 12, label: "December" },
// ];

// const getImageUrl = (image) => {
//   if (!image) return "";
//   if (typeof image === "string") return image;
//   if (typeof image === "object") return image.url || image.src || "";
//   return "";
// };

// const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;

// const formatStatus = (status) => statusLabel[status] || status || "Unknown";

// const statusStyles = {
//   in_process: "bg-amber-100 text-amber-800",
//   invoice_sent: "bg-emerald-100 text-emerald-800",
//   cancelled: "bg-rose-100 text-rose-800",
// };

// export default function InquiriesPage() {
//   const { userProfile } = useAuth();
//   const role = normalizeRole(userProfile?.role);
//   const isStaff = role === "admin" || role === "moderator";
//   const isAdmin = role === "admin";
//   const [loading, setLoading] = useState(true);
//   const [inquiries, setInquiries] = useState([]);
//   const [timeFilter, setTimeFilter] = useState("all");
//   const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
//   const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
//   const [activeInquiry, setActiveInquiry] = useState(null);
//   const [expandedInquiryId, setExpandedInquiryId] = useState(null);

//   const toggleInquiryExpand = (inquiryId) => {
//     setExpandedInquiryId((prev) => (prev === inquiryId ? null : inquiryId));
//   };

//   const refreshInquiries = async () => {
//     try {
//       setLoading(true);
//       const data = await getAllInquiries();
//       setInquiries(data.inquiries || []);
//     } catch (error) {
//       toast.error(error.message || "Failed to load inquiries");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isStaff) {
//       refreshInquiries();
//     }
//   }, [isStaff]);

//   const availableYears = useMemo(() => {
//     const currentYear = new Date().getFullYear();
//     const minYear = 2000;
//     const years = [];

//     for (let year = currentYear; year >= minYear; year -= 1) {
//       years.push(year);
//     }

//     return years;
//   }, []);

//   useEffect(() => {
//     if (availableYears.length > 0 && !availableYears.includes(Number(selectedYear))) {
//       setSelectedYear(String(availableYears[0]));
//     }
//   }, [availableYears, selectedYear]);

//   const filteredInquiries = useMemo(() => {
//     const list = [...inquiries].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));

//     if (timeFilter === "year") {
//       return list.filter((inquiry) => new Date(inquiry.createdAt).getFullYear() === Number(selectedYear));
//     }

//     if (timeFilter === "month") {
//       return list.filter((inquiry) => {
//         const createdAt = new Date(inquiry.createdAt);
//         return (
//           createdAt.getFullYear() === Number(selectedYear) && createdAt.getMonth() + 1 === Number(selectedMonth)
//         );
//       });
//     }

//     return list;
//   }, [inquiries, timeFilter, selectedYear, selectedMonth]);

//   const handleDelete = async (inquiry) => {
//     const label = inquiry.inquiryNumber || inquiry.id;
//     if (!confirm(`Delete inquiry ${label}?`)) {
//       return;
//     }

//     try {
//       const result = await deleteInquiry(inquiry.id);
//       toast.success(result.message || "Inquiry deleted");
//       await refreshInquiries();
//     } catch (error) {
//       toast.error(error.message || "Failed to delete inquiry");
//     }
//   };

//   if (!isStaff) {
//     return (
//       <DashboardLayout>
//         <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
//           <h1 className="text-2xl font-bold text-slate-900">All Inquiries</h1>
//           <p className="mt-2 text-slate-600">Only admin/moderator can access this page.</p>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="space-y-6 [color-scheme:light]">
//         <DashboardPageHeader
//           title="All Inquiries"
//           subtitle="Summary view for mobile. Expand any item to see full inquiry details."
//         />
//         <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-xl">
//           <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
//             <div className="max-w-2xl">
//               <p className="text-sm uppercase tracking-[0.3em] text-teal-200/80">Staff dashboard</p>
//               <h1 className="mt-2 text-3xl font-semibold md:text-4xl">All Inquiries</h1>
//               <p className="mt-3 text-sm leading-6 text-slate-200 md:text-base">
//                 Review every submitted inquiry, inspect the product images, and send invoices directly from the card view.
//               </p>
//             </div>

//             <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
//               <div>
//                 <div className="text-slate-300">Total</div>
//                 <div className="text-lg font-semibold">{inquiries.length}</div>
//               </div>
//               <div>
//                 <div className="text-slate-300">Visible</div>
//                 <div className="text-lg font-semibold">{filteredInquiries.length}</div>
//               </div>
//               <div>
//                 <div className="text-slate-300">Ready</div>
//                 <div className="text-lg font-semibold">{inquiries.filter((item) => item.linkedInvoice).length}</div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
//           <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
//             <div>
//               <h2 className="text-lg font-semibold text-slate-900">Filter by time</h2>
//               <p className="text-sm text-slate-600">Choose all inquiries, one year, or one month.</p>
//             </div>

//             <div className="flex flex-wrap gap-3">
//               <select value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
//                 <option value="all">All</option>
//                 <option value="year">Year</option>
//                 <option value="month">Month</option>
//               </select>
//               {(timeFilter === "year" || timeFilter === "month") ? (
//                 <select value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
//                   {availableYears.map((year) => (
//                     <option key={year} value={year}>{year}</option>
//                   ))}
//                 </select>
//               ) : null}
//               {timeFilter === "month" ? (
//                 <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
//                   {monthOptions.map((month) => (
//                     <option key={month.value} value={month.value}>{month.label}</option>
//                   ))}
//                 </select>
//               ) : null}
//             </div>
//           </div>
//         </div>

//         {loading ? (
//           <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">Loading inquiries...</div>
//         ) : filteredInquiries.length === 0 ? (
//           <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">No inquiries found.</div>
//         ) : (
//           <div className="grid gap-4">
//             {filteredInquiries.map((inquiry) => {
//               const isExpanded = expandedInquiryId === inquiry.id;

//               return (
//                 <article key={inquiry.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
//                   <div className="space-y-4 p-5 lg:hidden">
//                     <div className="flex items-center justify-between gap-3">
//                       <div className="min-w-0">
//                         <p className="truncate text-sm font-semibold text-slate-900">{inquiry.inquiryNumber}</p>
//                       </div>
//                       <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[inquiry.status] || "bg-slate-100 text-slate-700"}`}>
//                         {formatStatus(inquiry.status)}
//                       </span>
//                     </div>
//                     <div className="grid gap-3 sm:grid-cols-2">
//                       <div>
//                         <p className="truncate text-sm font-semibold text-slate-900">{inquiry.customer?.name || "N/A"}</p>
//                       </div>
//                       <div>
//                         <p className="truncate break-all text-sm text-slate-700">{inquiry.customer?.email || "Not provided"}</p>
//                       </div>
//                     </div>
//                     <div className="flex shrink-0 gap-2 flex-nowrap overflow-x-auto">
//                       <button
//                         type="button"
//                         onClick={() => setActiveInquiry(inquiry)}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
//                       >
//                         <Eye className="h-4 w-4" />
//                         <span className="hidden sm:inline">View</span>
//                       </button>
//                       {isAdmin ? (
//                         inquiry.linkedInvoice ? (
//                           <Link
//                             href={`/dashboard/invoices`}
//                             className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 sm:px-4"
//                           >
//                             <FileText className="h-4 w-4" />
//                             <span className="hidden sm:inline">Invoice</span>
//                           </Link>
//                         ) : (
//                           <Link href={`/dashboard/create-invoice?inquiryId=${inquiry.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 sm:px-4">
//                             <ChevronRight className="h-4 w-4" />
//                             <span className="hidden sm:inline">Create</span>
//                           </Link>
//                         )
//                       ) : null}
//                       {isAdmin ? (
//                         <button
//                           type="button"
//                           onClick={() => handleDelete(inquiry)}
//                           disabled={Boolean(inquiry.linkedInvoice)}
//                           className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                           <span className="hidden sm:inline">Delete</span>
//                         </button>
//                       ) : null}
//                       <button
//                         type="button"
//                         onClick={() => toggleInquiryExpand(inquiry.id)}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 sm:px-4"
//                       >
//                         <ChevronDown className={`h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`} />
//                         <span className="hidden sm:inline">{isExpanded ? "Collapse" : "Expand"}</span>
//                       </button>
//                     </div>
//                   </div>

//                   <div className={`${isExpanded ? "block" : "hidden"} border-t border-slate-200 bg-slate-50 p-5 lg:block`}>
//                     <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr_1.3fr_0.8fr_0.9fr_0.8fr_0.8fr_auto] lg:items-center">
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Inquiry ID</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900 break-all">{inquiry.inquiryNumber}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Customer</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900">{inquiry.customer?.name || "N/A"}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</p>
//                         <p className="mt-1 text-sm text-slate-700 break-all">{inquiry.customer?.email || "Not provided"}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Price</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(inquiry.total)}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Date</p>
//                         <p className="mt-1 text-sm text-slate-700">{new Date(inquiry.createdAt).toLocaleDateString()}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Method</p>
//                         <p className="mt-1 text-sm text-slate-700 capitalize">{String(inquiry.paymentMethod || "bank").replace("-", " ")}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Status</p>
//                         <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[inquiry.status] || "bg-slate-100 text-slate-700"}`}>{formatStatus(inquiry.status)}</span>
//                       </div>
//                       <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
//                         <button type="button" onClick={() => setActiveInquiry(inquiry)} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800">
//                           <Eye className="h-4 w-4" /> View
//                         </button>
//                         {isAdmin ? (
//                           inquiry.linkedInvoice ? (
//                             <Link
//                               href={`/dashboard/invoices`}
//                               className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
//                             >
//                               Invoice Created
//                             </Link>
//                           ) : (
//                             <Link href={`/dashboard/create-invoice?inquiryId=${inquiry.id}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">
//                               Create invoice <ChevronRight className="h-4 w-4" />
//                             </Link>
//                           )
//                         ) : null}
//                         {isAdmin ? (
//                           <button
//                             type="button"
//                             onClick={() => handleDelete(inquiry)}
//                             disabled={Boolean(inquiry.linkedInvoice)}
//                             className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
//                           >
//                             <Trash2 className="h-4 w-4" /> Delete
//                           </button>
//                         ) : null}
//                       </div>
//                     </div>
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//           )}

//         {activeInquiry ? (
//           <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
//             <div className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-2xl">
//               <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
//                 <div>
//                   <p className="text-sm uppercase tracking-[0.25em] text-teal-600">Inquiry detail</p>
//                   <h2 className="mt-1 text-2xl font-semibold text-slate-900">{activeInquiry.inquiryNumber}</h2>
//                 </div>
//                 <button type="button" onClick={() => setActiveInquiry(null)} className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200">
//                   <X className="h-5 w-5" />
//                 </button>
//               </div>

//               <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-6">
//                 <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
//                   <section className="space-y-5">
//                     <div className="rounded-3xl bg-slate-50 p-5">
//                       <div className="flex flex-wrap items-center gap-3">
//                         <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[activeInquiry.status] || "bg-slate-100 text-slate-700"}`}>{formatStatus(activeInquiry.status)}</span>
//                         <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{new Date(activeInquiry.createdAt).toLocaleString()}</span>
//                         <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{formatCurrency(activeInquiry.total)}</span>
//                       </div>

//                       <div className="mt-4 grid gap-4 md:grid-cols-2">
//                         <div className="rounded-2xl bg-white p-4 shadow-sm">
//                           <p className="text-sm font-semibold text-slate-900">Customer details</p>
//                           <div className="mt-3 space-y-1 text-sm text-slate-600">
//                             <p>{activeInquiry.customer?.name}</p>
//                             <p>{activeInquiry.customer?.email}</p>
//                             <p>{activeInquiry.customer?.phone}</p>
//                             <p>{activeInquiry.customer?.address}</p>
//                             <p>{activeInquiry.customer?.city}, {activeInquiry.customer?.state} {activeInquiry.customer?.zipCode}</p>
//                             {activeInquiry.customer?.notes ? <p>Note: {activeInquiry.customer.notes}</p> : null}
//                           </div>
//                         </div>

//                         <div className="rounded-2xl bg-white p-4 shadow-sm">
//                           <p className="text-sm font-semibold text-slate-900">Order summary</p>
//                           <div className="mt-3 space-y-1 text-sm text-slate-600">
//                             <p>Payment method: {activeInquiry.paymentMethod || "bank"}</p>
//                             <p>Subtotal: {formatCurrency(activeInquiry.subtotal)}</p>
//                             <p>Products: {activeInquiry.items?.length || 0}</p>
//                             <p>Linked invoice: {activeInquiry.linkedInvoice ? "Yes" : "No"}</p>
//                           </div>
//                         </div>
//                       </div>
//                     </div>

//                     {(activeInquiry.items || []).map((item, index) => {
//                       const imageUrl = getImageUrl(item.image);

//                       return (
//                         <div key={`${item.productId || "item"}-${index}`} className="flex gap-4 rounded-3xl border border-slate-200 p-4">
//                           <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-100">
//                             {imageUrl ? <img src={imageUrl} alt={item.title || item.name} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-slate-400"><Package className="h-5 w-5" /></div>}
//                           </div>
//                           <div className="min-w-0 flex-1">
//                             <div className="flex flex-wrap items-start justify-between gap-2">
//                               <div>
//                                 <p className="font-semibold text-slate-900">{item.title || item.name}</p>
//                                 <p className="text-sm text-slate-600">{item.name}</p>
//                               </div>
//                               <p className="font-semibold text-slate-900">{formatCurrency(item.lineTotal)}</p>
//                             </div>

//                             <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-4">
//                               <p>Qty: {Number(item.quantity || 0)}</p>
//                               <p>Unit: {formatCurrency(item.unitPrice)}</p>
//                               <p>Discount: {formatCurrency(item.discount)}</p>
//                               <p className="sm:text-right">Line total: {formatCurrency(item.lineTotal)}</p>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </section>

//                   <aside className="space-y-5">
//                     <div className="rounded-3xl bg-slate-950 p-5 text-white">
//                       <p className="text-sm uppercase tracking-[0.25em] text-slate-300">Actions</p>
//                       <div className="mt-4 flex flex-col gap-3">
//                         {isAdmin ? (
//                           activeInquiry.linkedInvoice ? (
//                             <button
//                               type="button"
//                               disabled
//                               className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-emerald-200"
//                             >
//                               Invoice Created
//                             </button>
//                           ) : (
//                             <Link href={`/dashboard/create-invoice?inquiryId=${activeInquiry.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700">
//                               Create invoice <ChevronRight className="h-4 w-4" />
//                             </Link>
//                           )
//                         ) : null}
//                         {isAdmin ? (
//                           <button
//                             type="button"
//                             onClick={() => {
//                               setActiveInquiry(null);
//                               handleDelete(activeInquiry);
//                             }}
//                             disabled={Boolean(activeInquiry.linkedInvoice)}
//                             className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
//                           >
//                             <Trash2 className="h-4 w-4" /> Delete inquiry
//                           </button>
//                         ) : null}
//                       </div>
//                     </div>

//                     <div className="rounded-3xl border border-slate-200 p-5">
//                       <p className="text-sm font-semibold text-slate-900">Customer note</p>
//                       <p className="mt-2 text-sm leading-6 text-slate-600">
//                         {activeInquiry.customer?.notes || "No extra note added by the customer."}
//                       </p>
//                     </div>
//                   </aside>
//                 </div>
//               </div>
//             </div>
//           </div>
//         ) : null}
//       </div>
//     </DashboardLayout>
//   );
// }


"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import DashboardPageHeader from "@/components/Dashboard/DashboardPageHeader";
import { useAuth } from "@/context/AuthContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import { deleteInquiry, getAllInquiries } from "@/services/orderFlowService";
import { CalendarDays, ChevronDown, ChevronRight, Eye, FileText, Package, Search, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

const statusLabel = {
  in_process: "In Process",
  invoice_sent: "Invoice Sent",
  cancelled: "Cancelled",
};

const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

const getImageUrl = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;
  if (typeof image === "object") return image.url || image.src || "";
  return "";
};

const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;

const formatStatus = (status) => statusLabel[status] || status || "Unknown";

const statusStyles = {
  in_process: "bg-amber-100 text-amber-800",
  invoice_sent: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export default function InquiriesPage() {
  const { userProfile } = useAuth();
  const role = normalizeRole(userProfile?.role);
  const isStaff = role === "admin" || role === "moderator";
  const isAdmin = role === "admin";
  const [loading, setLoading] = useState(true);
  const [inquiries, setInquiries] = useState([]);
  const [timeFilter, setTimeFilter] = useState("all");
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(String(new Date().getMonth() + 1));
  const [selectedDay, setSelectedDay] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [activeInquiry, setActiveInquiry] = useState(null);
  const [expandedInquiryId, setExpandedInquiryId] = useState(null);

  const toggleInquiryExpand = (inquiryId) => {
    setExpandedInquiryId((prev) => (prev === inquiryId ? null : inquiryId));
  };

  const refreshInquiries = async () => {
    try {
      setLoading(true);
      const data = await getAllInquiries();
      setInquiries(data.inquiries || []);
    } catch (error) {
      toast.error(error.message || "Failed to load inquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isStaff) {
      refreshInquiries();
    }
  }, [isStaff]);

  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const minYear = 2000;
    const years = [];

    for (let year = currentYear; year >= minYear; year -= 1) {
      years.push(year);
    }

    return years;
  }, []);

  useEffect(() => {
    if (availableYears.length > 0 && !availableYears.includes(Number(selectedYear))) {
      setSelectedYear(String(availableYears[0]));
    }
  }, [availableYears, selectedYear]);

const filteredInquiries = useMemo(() => {
  let list = [...inquiries].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));

  if (statusFilter !== "all") {
    list = list.filter((inquiry) => inquiry.status === statusFilter);
  }

  const term = searchTerm.trim().toLowerCase();
  if (term) {
    list = list.filter((inquiry) => {
      const haystack = [
        inquiry.inquiryNumber,
        inquiry.customer?.name,
        inquiry.customer?.email,
        inquiry.customer?.phone,
        inquiry.customer?.companyName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }
if (timeFilter === "year") {
  list = list.filter((inquiry) => new Date(inquiry.createdAt).getFullYear() === Number(selectedYear));
} else if (timeFilter === "month") {
  list = list.filter((inquiry) => {
    const createdAt = new Date(inquiry.createdAt);
    return (
      createdAt.getFullYear() === Number(selectedYear) &&
      createdAt.getMonth() + 1 === Number(selectedMonth)
    );
  });
} else if (timeFilter === "day") {
  list = list.filter((inquiry) => {
    if (!selectedDay) return true;
    const createdAt = new Date(inquiry.createdAt);
    const [year, month, day] = selectedDay.split("-").map(Number);
    return (
      createdAt.getFullYear() === year &&
      createdAt.getMonth() + 1 === month &&
      createdAt.getDate() === day
    );
  });
}

  return list;
}, [inquiries, timeFilter, selectedYear, selectedMonth, selectedDay, statusFilter, searchTerm]);

  const handleDelete = async (inquiry) => {
    const label = inquiry.inquiryNumber || inquiry.id;
    if (!confirm(`Delete inquiry ${label}?`)) {
      return;
    }

    try {
      const result = await deleteInquiry(inquiry.id);
      toast.success(result.message || "Inquiry deleted");
      await refreshInquiries();
    } catch (error) {
      toast.error(error.message || "Failed to delete inquiry");
    }
  };

  if (!isStaff) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-2xl font-bold text-slate-900">All Inquiries</h1>
          <p className="mt-2 text-slate-600">Only admin/moderator can access this page.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 [color-scheme:light]">
        <DashboardPageHeader
          title="All Inquiries"
          subtitle="Summary view for mobile. Expand any item to see full inquiry details."
        />
        <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.3em] text-teal-200/80">Staff dashboard</p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">All Inquiries</h1>
              <p className="mt-3 text-sm leading-6 text-slate-200 md:text-base">
                Review every submitted inquiry, inspect the product images, and send invoices directly from the card view.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
              <div>
                <div className="text-slate-300">Total</div>
                <div className="text-lg font-semibold">{inquiries.length}</div>
              </div>
              <div>
                <div className="text-slate-300">Visible</div>
                <div className="text-lg font-semibold">{filteredInquiries.length}</div>
              </div>
              <div>
                <div className="text-slate-300">Ready</div>
                <div className="text-lg font-semibold">{inquiries.filter((item) => item.linkedInvoice).length}</div>
              </div>
            </div>
          </div>
        </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
  <div className="flex items-center gap-2 text-slate-900">
    <Search className="h-5 w-5 text-teal-600" />
    <div>
      <h2 className="text-lg font-semibold">Search and filter</h2>
      <p className="text-sm text-slate-600">Search by inquiry number, customer name or email. Filter by status or created date.</p>
    </div>
  </div>

  <div className="mt-4 space-y-3">
    {/* Row 1: search */}
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-teal-500">
      <Search className="h-4 w-4 text-slate-400" />
      <input
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search inquiry no, customer name or email"
        className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
      {searchTerm ? (
        <button
          type="button"
          onClick={() => setSearchTerm("")}
          className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </label>

    {/* Row 2: status + created date filter */}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
      <select
        value={statusFilter}
        onChange={(event) => setStatusFilter(event.target.value)}
        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500"
      >
        <option value="all">All statuses</option>
        <option value="in_process">In Process</option>
        <option value="invoice_sent">Invoice Sent</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <select
        value={timeFilter}
        onChange={(event) => setTimeFilter(event.target.value)}
        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500"
      >
        <option value="all">All dates</option>
        <option value="year">By year</option>
        <option value="month">By month</option>
        <option value="day">By Day</option>
      </select>

      {(timeFilter === "year" || timeFilter === "month") ? (
        <select
          value={selectedYear}
          onChange={(event) => setSelectedYear(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500"
        >
          {availableYears.map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      ) : null}

      {timeFilter === "month" ? (
        <select
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500"
        >
          {monthOptions.map((month) => (
            <option key={month.value} value={month.value}>{month.label}</option>
          ))}
        </select>
      ) : null}

      {timeFilter === "day" ? (
  <input
    type="date"
    value={selectedDay}
    onChange={(event) => setSelectedDay(event.target.value)}
    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500"
  />
) : null}

      <button
        type="button"
        onClick={() => {
          setSearchTerm("");
          setStatusFilter("all");
          setTimeFilter("all");
          setTimeFilter("all");
        }}
        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Clear
      </button>
    </div>
  </div>
</div>

        {loading ? (
          <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">Loading inquiries...</div>
        ) : filteredInquiries.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">No inquiries found.</div>
        ) : (
          <div className="grid gap-4">
            {filteredInquiries.map((inquiry) => {
              const isExpanded = expandedInquiryId === inquiry.id;

              return (
                <article key={inquiry.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                  <div className="space-y-4 p-5 lg:hidden">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{inquiry.inquiryNumber}</p>
                      </div>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[inquiry.status] || "bg-slate-100 text-slate-700"}`}>
                        {formatStatus(inquiry.status)}
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="truncate text-sm font-semibold text-slate-900">{inquiry.customer?.name || "N/A"}</p>
                      </div>
                      <div>
                        <p className="truncate break-all text-sm text-slate-700">{inquiry.customer?.email || "Not provided"}</p>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2 flex-nowrap overflow-x-auto">
                      <button
                        type="button"
                        onClick={() => setActiveInquiry(inquiry)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="hidden sm:inline">View</span>
                      </button>
                      {isAdmin ? (
                        inquiry.linkedInvoice ? (
                          <Link
                            href={`/dashboard/invoices`}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 sm:px-4"
                          >
                            <FileText className="h-4 w-4" />
                            <span className="hidden sm:inline">Invoice</span>
                          </Link>
                        ) : (
                          <Link href={`/dashboard/create-invoice?inquiryId=${inquiry.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 sm:px-4">
                            <ChevronRight className="h-4 w-4" />
                            <span className="hidden sm:inline">Create</span>
                          </Link>
                        )
                      ) : null}
                      {isAdmin ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(inquiry)}
                          disabled={Boolean(inquiry.linkedInvoice)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => toggleInquiryExpand(inquiry.id)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 sm:px-4"
                      >
                        <ChevronDown className={`h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`} />
                        <span className="hidden sm:inline">{isExpanded ? "Collapse" : "Expand"}</span>
                      </button>
                    </div>
                  </div>

                  <div className={`${isExpanded ? "block" : "hidden"} border-t border-slate-200 bg-slate-50 p-5 lg:block`}>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr_1.3fr_0.8fr_0.9fr_0.8fr_0.8fr_auto] lg:items-center">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Inquiry ID</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 break-all">{inquiry.inquiryNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Customer</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{inquiry.customer?.name || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</p>
                        <p className="mt-1 text-sm text-slate-700 break-all">{inquiry.customer?.email || "Not provided"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Price</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(inquiry.total)}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Date</p>
                        <p className="mt-1 text-sm text-slate-700">{new Date(inquiry.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Method</p>
                        <p className="mt-1 text-sm text-slate-700 capitalize">{String(inquiry.paymentMethod || "bank").replace("-", " ")}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Status</p>
                        <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[inquiry.status] || "bg-slate-100 text-slate-700"}`}>{formatStatus(inquiry.status)}</span>
                      </div>
                      <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
                        <button type="button" onClick={() => setActiveInquiry(inquiry)} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800">
                          <Eye className="h-4 w-4" /> View
                        </button>
                        {isAdmin ? (
                          inquiry.linkedInvoice ? (
                            <Link
                              href={`/dashboard/invoices`}
                              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
                            >
                              Invoice Created
                            </Link>
                          ) : (
                            <Link href={`/dashboard/create-invoice?inquiryId=${inquiry.id}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700">
                              Create invoice <ChevronRight className="h-4 w-4" />
                            </Link>
                          )
                        ) : null}
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(inquiry)}
                            disabled={Boolean(inquiry.linkedInvoice)}
                            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" /> Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          )}

        {activeInquiry ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-teal-600">Inquiry detail</p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">{activeInquiry.inquiryNumber}</h2>
                </div>
                <button type="button" onClick={() => setActiveInquiry(null)} className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[calc(92vh-88px)] overflow-y-auto px-6 py-6">
                <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
                  <section className="space-y-5">
                    <div className="rounded-3xl bg-slate-50 p-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[activeInquiry.status] || "bg-slate-100 text-slate-700"}`}>{formatStatus(activeInquiry.status)}</span>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{new Date(activeInquiry.createdAt).toLocaleString()}</span>
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700">{formatCurrency(activeInquiry.total)}</span>
                      </div>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl bg-white p-4 shadow-sm">
                          <p className="text-sm font-semibold text-slate-900">Customer details</p>
                          <div className="mt-3 space-y-1 text-sm text-slate-600">
                            <p>{activeInquiry.customer?.name}</p>
                            <p>{activeInquiry.customer?.email}</p>
                            <p>{activeInquiry.customer?.phone}</p>
                            <p>{activeInquiry.customer?.address}</p>
                            <p>{activeInquiry.customer?.city}, {activeInquiry.customer?.state} {activeInquiry.customer?.zipCode}</p>
                            {activeInquiry.customer?.notes ? <p>Note: {activeInquiry.customer.notes}</p> : null}
                          </div>
                        </div>

                        <div className="rounded-2xl bg-white p-4 shadow-sm">
                          <p className="text-sm font-semibold text-slate-900">Order summary</p>
                          <div className="mt-3 space-y-1 text-sm text-slate-600">
                            <p>Payment method: {activeInquiry.paymentMethod || "bank"}</p>
                            <p>Subtotal: {formatCurrency(activeInquiry.subtotal)}</p>
                            <p>Products: {activeInquiry.items?.length || 0}</p>
                            <p>Linked invoice: {activeInquiry.linkedInvoice ? "Yes" : "No"}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {(activeInquiry.items || []).map((item, index) => {
                      const imageUrl = getImageUrl(item.image);

                      return (
                        <div key={`${item.productId || "item"}-${index}`} className="flex gap-4 rounded-3xl border border-slate-200 p-4">
                          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-100">
                            {imageUrl ? <img src={imageUrl} alt={item.title || item.name} className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-slate-400"><Package className="h-5 w-5" /></div>}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="font-semibold text-slate-900">{item.title || item.name}</p>
                                <p className="text-sm text-slate-600">{item.name}</p>
                              </div>
                              <p className="font-semibold text-slate-900">{formatCurrency(item.lineTotal)}</p>
                            </div>

                            <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-4">
                              <p>Qty: {Number(item.quantity || 0)}</p>
                              <p>Unit: {formatCurrency(item.unitPrice)}</p>
                              <p>Discount: {formatCurrency(item.discount)}</p>
                              <p className="sm:text-right">Line total: {formatCurrency(item.lineTotal)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </section>

                  <aside className="space-y-5">
                    <div className="rounded-3xl bg-slate-950 p-5 text-white">
                      <p className="text-sm uppercase tracking-[0.25em] text-slate-300">Actions</p>
                      <div className="mt-4 flex flex-col gap-3">
                        {isAdmin ? (
                          activeInquiry.linkedInvoice ? (
                            <button
                              type="button"
                              disabled
                              className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-medium text-emerald-200"
                            >
                              Invoice Created
                            </button>
                          ) : (
                            <Link href={`/dashboard/create-invoice?inquiryId=${activeInquiry.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700">
                              Create invoice <ChevronRight className="h-4 w-4" />
                            </Link>
                          )
                        ) : null}
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveInquiry(null);
                              handleDelete(activeInquiry);
                            }}
                            disabled={Boolean(activeInquiry.linkedInvoice)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" /> Delete inquiry
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="rounded-3xl border border-slate-200 p-5">
                      <p className="text-sm font-semibold text-slate-900">Customer note</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {activeInquiry.customer?.notes || "No extra note added by the customer."}
                      </p>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}