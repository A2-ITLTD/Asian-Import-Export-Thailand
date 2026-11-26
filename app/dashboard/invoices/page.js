

// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import DashboardLayout from "@/components/Dashboard/DashboardLayout";
// import DashboardPageHeader from "@/components/Dashboard/DashboardPageHeader";
// import { useAuth } from "@/context/AuthContext";
// import { normalizeRole } from "@/config/dashboardRoutes";
// import { deleteInvoice, downloadInvoicePdf, getAllInvoices } from "@/services/orderFlowService";
// import { ChevronDown, Download, Eye, Filter, Package, Pencil, Search, Trash2, X } from "lucide-react";
// import toast from "react-hot-toast";

// const paymentStatusLabel = {
//   due: "Due",
//   unpaid: "Unpaid",
//   partial: "Partial",
//   full: "Full",
//   paid: "Full",
// };

// const paymentStatusStyles = {
//   due: "bg-amber-100 text-amber-800",
//   unpaid: "bg-rose-100 text-rose-800",
//   partial: "bg-orange-100 text-orange-800",
//   full: "bg-emerald-100 text-emerald-800",
//   paid: "bg-emerald-100 text-emerald-800",
// };

// const statusPriority = {
//   due: 0,
//   unpaid: 1,
//   partial: 2,
//   full: 3,
//   paid: 3,
// };

// const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;

// const getImageUrl = (image) => {
//   if (!image) return "";
//   if (typeof image === "string") return image;
//   if (typeof image === "object") return image.url || image.src || "";
//   return "";
// };

// const normalizeInvoiceStatus = (status) => {
//   const normalized = String(status || "unpaid").trim().toLowerCase();
//   return normalized === "paid" ? "full" : normalized;
// };

// const parseMetaLine = (text, label) => {
//   if (!text) return "";
//   const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
//   const match = String(text).match(new RegExp(`(?:^|\\n)${escaped}:\\s*(.+)`, "i"));
//   return match?.[1]?.trim() || "";
// };

// const formatDateLabel = (value) => {
//   if (!value) return "—";
//   const date = new Date(value);
//   if (Number.isNaN(date.getTime())) return String(value);
//   return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
// };

// export default function AdminInvoicesPage() {
//   const router = useRouter();
//   const { userProfile } = useAuth();
//   const role = normalizeRole(userProfile?.role);
//   const isStaff = role === "admin" || role === "moderator";
//   const isAdmin = role === "admin";
//   const [loading, setLoading] = useState(true);
//   const [invoices, setInvoices] = useState([]);
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [sortBy, setSortBy] = useState("newest");
//   const [searchTerm, setSearchTerm] = useState("");
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [deletingId, setDeletingId] = useState("");
//   const [activeInvoice, setActiveInvoice] = useState(null);
//   const [expandedInvoiceId, setExpandedInvoiceId] = useState(null);

//   const toggleInvoiceExpand = (invoiceId) => {
//     setExpandedInvoiceId((prev) => (prev === invoiceId ? null : invoiceId));
//   };

//   const loadInvoices = async () => {
//     try {
//       setLoading(true);
//       const data = await getAllInvoices();
//       setInvoices(data.invoices || []);
//     } catch (error) {
//       toast.error(error.message || "Failed to load invoices");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isStaff) {
//       loadInvoices();
//     } else {
//       setLoading(false);
//     }
//   }, [isStaff]);

//   const handleDownloadPdf = async (invoice) => {
//     try {
//       const blob = await downloadInvoicePdf(invoice.id);
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.download = `${invoice.invoiceNumber || "invoice"}.pdf`;
//       document.body.appendChild(link);
//       link.click();
//       link.remove();
//       URL.revokeObjectURL(url);
//     } catch (error) {
//       toast.error(error.message || "Failed to download PDF");
//     }
//   };

//   const handleDelete = async (invoice) => {
//     if (!confirm(`Delete invoice ${invoice.invoiceNumber}?`)) {
//       return;
//     }

//     try {
//       setDeletingId(invoice.id);
//       const result = await deleteInvoice(invoice.id);
//       toast.success(result.message || "Invoice deleted");
//       await loadInvoices();
//     } catch (error) {
//       toast.error(error.message || "Failed to delete invoice");
//     } finally {
//       setDeletingId("");
//     }
//   };

//   // const handleEdit = (invoice) => {
//   //   router.push(`/dashboard/invoices/${invoice.id}/edit`);
//   // };

//     const handleEdit = (invoice) => {
//     router.push(`/dashboard/invoices/edit?invoiceId=${encodeURIComponent(invoice.id)}`);
//   };

//   const filteredInvoices = useMemo(() => {
//     const list = invoices.map((invoice) => ({
//       ...invoice,
//       normalizedStatus: normalizeInvoiceStatus(invoice.paymentStatus),
//     }));

//     const statusFiltered = statusFilter === "all" ? list : list.filter((invoice) => invoice.normalizedStatus === statusFilter);

//     const term = searchTerm.trim().toLowerCase();
//     const searchFiltered = term
//       ? statusFiltered.filter((invoice) => {
//           const haystack = [
//             invoice.invoiceNumber,
//             invoice.customer?.name,
//             invoice.customer?.email,
//             invoice.customer?.companyName,
//             invoice.customer?.phone,
//           ]
//             .filter(Boolean)
//             .join(" ")
//             .toLowerCase();
//           return haystack.includes(term);
//         })
//       : statusFiltered;

//     const fromTime = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
//     const toTime = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

//     const dateFiltered = searchFiltered.filter((invoice) => {
//       const rawDate = invoice.issuedAt || invoice.createdAt;
//       const time = rawDate ? new Date(rawDate).getTime() : NaN;
//       if (Number.isNaN(time)) return true;
//       if (fromTime !== null && time < fromTime) return false;
//       if (toTime !== null && time > toTime) return false;
//       return true;
//     });

//     return [...dateFiltered].sort((left, right) => {
//       if (sortBy === "status") {
//         const diff = (statusPriority[left.normalizedStatus] ?? 99) - (statusPriority[right.normalizedStatus] ?? 99);
//         if (diff !== 0) return diff;
//       }

//       return new Date(right.issuedAt || right.createdAt) - new Date(left.issuedAt || left.createdAt);
//     });
//   }, [invoices, sortBy, statusFilter, searchTerm, dateFrom, dateTo]);

//   const totalBalance = useMemo(
//     () => filteredInvoices.reduce((sum, invoice) => sum + Number(invoice.balanceDue || 0), 0),
//     [filteredInvoices]
//   );

//   const activeInvoiceItems = activeInvoice?.items || [];
//   const activeInvoiceStatus = activeInvoice ? normalizeInvoiceStatus(activeInvoice.paymentStatus) : "";
//   const activeIssueDate =
//     (activeInvoice && parseMetaLine(activeInvoice.notes, "Issue Date")) ||
//     activeInvoice?.issuedAt ||
//     activeInvoice?.createdAt;
//   const activeValidityDate =
//     (activeInvoice && parseMetaLine(activeInvoice.notes, "Validity Date")) || "";

//   if (!isStaff) {
//     return (
//       <DashboardLayout>
//         <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
//           <h1 className="text-2xl font-bold text-slate-900">Invoice Management</h1>
//           <p className="mt-2 text-slate-600">Only admin/moderator can access the invoice management route.</p>
//         </div>
//       </DashboardLayout>
//     );
//   }

//   return (
//     <DashboardLayout>
//       <div className="space-y-6 [color-scheme:light]">
//         <DashboardPageHeader
//           title="Invoice Management"
//           subtitle="Search, filter, and inspect every invoice."
//         />

//         <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-xl">
//           <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
//             <div className="max-w-2xl">
//               <p className="text-sm uppercase tracking-[0.3em] text-teal-200/80">Admin billing</p>
//               <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Invoices</h1>
//               <p className="mt-3 text-sm leading-6 text-slate-200 md:text-base">
//                 Review every sent invoice, search by customer or number, filter by date, download PDFs, edit, or delete.
//               </p>
//             </div>

//             <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
//               <div>
//                 <div className="text-slate-300">Count</div>
//                 <div className="text-lg font-semibold">{filteredInvoices.length}</div>
//               </div>
//               <div>
//                 <div className="text-slate-300">Balance</div>
//                 <div className="text-lg font-semibold">{formatCurrency(totalBalance)}</div>
//               </div>
//               <div>
//                 <div className="text-slate-300 hidden md:block">Ready</div>
//                 <div className="text-lg font-semibold hidden md:block">PDF</div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
//           <div className="flex items-center gap-2 text-slate-900">
//             <Filter className="h-5 w-5 text-teal-600" />
//             <div>
//               <h2 className="text-lg font-semibold">Search, filter and sort</h2>
//               <p className="text-sm text-slate-600">Find invoices by number, customer name, or email. Filter by created date range.</p>
//             </div>
//           </div>

//           <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_0.8fr_0.9fr_0.9fr_0.9fr_auto]">
//             <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-teal-500">
//               <Search className="h-4 w-4 text-slate-400" />
//               <input
//                 value={searchTerm}
//                 onChange={(event) => setSearchTerm(event.target.value)}
//                 placeholder="Search invoice no, customer name or email"
//                 className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
//               />
//               {searchTerm ? (
//                 <button
//                   type="button"
//                   onClick={() => setSearchTerm("")}
//                   className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
//                   aria-label="Clear search"
//                 >
//                   <X className="h-3.5 w-3.5" />
//                 </button>
//               ) : null}
//             </label>

//             <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
//               <option value="all">All statuses</option>
//               <option value="due">Due</option>
//               <option value="unpaid">Unpaid</option>
//               <option value="partial">Partial</option>
//               <option value="full">Full</option>
//             </select>

//             <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
//               <option value="newest">Sort: Newest</option>
//               <option value="status">Sort: Payment status</option>
//             </select>

//             <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
//               <span className="text-xs font-medium text-slate-500">From</span>
//               <input
//                 type="date"
//                 value={dateFrom}
//                 onChange={(event) => setDateFrom(event.target.value)}
//                 className="w-full bg-transparent text-sm text-slate-900 outline-none"
//               />
//             </label>

//             <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
//               <span className="text-xs font-medium text-slate-500">To</span>
//               <input
//                 type="date"
//                 value={dateTo}
//                 onChange={(event) => setDateTo(event.target.value)}
//                 className="w-full bg-transparent text-sm text-slate-900 outline-none"
//               />
//             </label>

//             <button
//               type="button"
//               onClick={() => {
//                 setSearchTerm("");
//                 setStatusFilter("all");
//                 setSortBy("newest");
//                 setDateFrom("");
//                 setDateTo("");
//               }}
//               className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
//             >
//               Clear
//             </button>
//           </div>
//         </div>

//         {loading ? (
//           <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">Loading invoices...</div>
//         ) : filteredInvoices.length === 0 ? (
//           <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">No invoices found.</div>
//         ) : (
//           <div className="grid gap-4">
//             {filteredInvoices.map((invoice) => {
//               const normalizedStatus = invoice.normalizedStatus;
//               const isExpanded = expandedInvoiceId === invoice.id;

//               return (
//                 <article key={invoice.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
//                   <div className="space-y-4 p-5 lg:hidden">
//                     <div className="flex items-center justify-between gap-1">
//                       <p className="truncate text-sm font-semibold text-slate-900">{invoice.invoiceNumber}</p>
//                       <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusStyles[normalizedStatus] || "bg-slate-100 text-slate-700"}`}>
//                         {paymentStatusLabel[normalizedStatus] || normalizedStatus}
//                       </span>
//                     </div>
//                     <div>
//                       <p className="truncate text-sm font-normal text-slate-700">{invoice.customer?.name || "N/A"}</p>
//                       <p className="truncate text-xs text-slate-500">{invoice.customer?.email || ""}</p>
//                     </div>
//                     <div className="flex shrink-0 gap-2 flex-nowrap overflow-x-auto">
//                       <button
//                         type="button"
//                         onClick={() => setActiveInvoice(invoice)}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-teal-700 sm:px-4"
//                       >
//                         <Eye className="h-4 w-4" />
//                         <span className="hidden sm:inline">View</span>
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => handleEdit(invoice)}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-medium text-white hover:bg-amber-600 sm:px-4"
//                       >
//                         <Pencil className="h-4 w-4" />
//                         <span className="hidden sm:inline">Edit</span>
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => handleDownloadPdf(invoice)}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
//                       >
//                         <Download className="h-4 w-4" />
//                         <span className="hidden sm:inline">PDF</span>
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => toggleInvoiceExpand(invoice.id)}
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
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Invoice ID</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900 break-all">{invoice.invoiceNumber}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Customer</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900">{invoice.customer?.name || "N/A"}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</p>
//                         <p className="mt-1 text-sm text-slate-700 break-all">{invoice.customer?.email || "Not provided"}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Price</p>
//                         <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(invoice.total)}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Date</p>
//                         <p className="mt-1 text-sm text-slate-700">{new Date(invoice.issuedAt || invoice.createdAt).toLocaleDateString()}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Method</p>
//                         <p className="mt-1 text-sm text-slate-700 capitalize">{String(invoice.customer?.paymentMethod || "bank").replace(/-/g, " ")}</p>
//                       </div>
//                       <div>
//                         <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Paid</p>
//                         <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentStatusStyles[normalizedStatus] || "bg-slate-100 text-slate-700"}`}>
//                           {paymentStatusLabel[normalizedStatus] || normalizedStatus}
//                         </span>
//                       </div>
//                       <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
//                         <button
//                           type="button"
//                           onClick={() => setActiveInvoice(invoice)}
//                           className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700"
//                         >
//                           <Eye className="h-4 w-4" /> View
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleEdit(invoice)}
//                           className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-amber-600"
//                         >
//                           <Pencil className="h-4 w-4" /> Edit
//                         </button>
//                         <button
//                           type="button"
//                           onClick={() => handleDownloadPdf(invoice)}
//                           className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
//                         >
//                           <Download className="h-4 w-4" /> PDF
//                         </button>
//                         {isAdmin ? (
//                           <button
//                             type="button"
//                             onClick={() => handleDelete(invoice)}
//                             disabled={deletingId === invoice.id}
//                             className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
//                           >
//                             <Trash2 className="h-4 w-4" /> {deletingId === invoice.id ? "Deleting..." : "Delete"}
//                           </button>
//                         ) : null}
//                       </div>
//                     </div>
//                   </div>
//                 </article>
//               );
//             })}
//           </div>
//         )}

//         {activeInvoice ? (
//           <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
//             <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl">
//               {/* Header */}
//               <div className="border-b border-slate-200 bg-white px-6 py-4">
//                 <div className="flex flex-wrap items-start justify-between gap-3">
//                   <div className="min-w-0">
//                     <p className="text-xs uppercase tracking-[0.25em] text-teal-600">Invoice detail</p>
//                     <h2 className="mt-1 truncate text-2xl font-semibold text-slate-900">{activeInvoice.invoiceNumber}</h2>
//                   </div>

//                   <div className="flex shrink-0 items-center gap-2">
//                     <button
//                       type="button"
//                       onClick={() => handleEdit(activeInvoice)}
//                       className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600 sm:px-4"
//                     >
//                       <Pencil className="h-4 w-4" />
//                       <span className="hidden sm:inline">Edit</span>
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => handleDownloadPdf(activeInvoice)}
//                       className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
//                     >
//                       <Download className="h-4 w-4" />
//                       <span className="hidden sm:inline">Download PDF</span>
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() => setActiveInvoice(null)}
//                       className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
//                       aria-label="Close"
//                     >
//                       <X className="h-5 w-5" />
//                     </button>
//                   </div>
//                 </div>

//                 {/* Meta strip */}
//                 <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
//                   <span className={`rounded-full px-3 py-1 font-semibold ${paymentStatusStyles[activeInvoiceStatus] || "bg-slate-100 text-slate-700"}`}>
//                     {paymentStatusLabel[activeInvoiceStatus] || activeInvoiceStatus}
//                   </span>
//                   <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
//                     Issue date: {formatDateLabel(activeIssueDate)}
//                   </span>
//                   <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
//                     Validity: {formatDateLabel(activeValidityDate)}
//                   </span>
//                   <span className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
//                     Total: {formatCurrency(activeInvoice.total)}
//                   </span>
//                   <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
//                     Currency: {activeInvoice.currency || "USD"}
//                   </span>
//                 </div>
//               </div>

//               {/* Body */}
//               <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-6 py-6">
//                 <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
//                   <section className="space-y-5">
//                     <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                       <h3 className="text-sm font-semibold text-slate-900">Customer</h3>
//                       <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
//                         <p><span className="text-slate-400">Name:</span> {activeInvoice.customer?.name || "—"}</p>
//                         <p><span className="text-slate-400">Company:</span> {activeInvoice.customer?.companyName || "—"}</p>
//                         <p><span className="text-slate-400">Email:</span> {activeInvoice.customer?.email || "—"}</p>
//                         <p><span className="text-slate-400">Phone:</span> {activeInvoice.customer?.phone || "—"}</p>
//                         <p className="sm:col-span-2"><span className="text-slate-400">Address:</span> {activeInvoice.customer?.address || "—"}</p>
//                         <p><span className="text-slate-400">City:</span> {activeInvoice.customer?.city || "—"}</p>
//                         <p><span className="text-slate-400">State/Zone:</span> {activeInvoice.customer?.state || activeInvoice.customer?.zone || "—"}</p>
//                         <p><span className="text-slate-400">Zip:</span> {activeInvoice.customer?.zipCode || "—"}</p>
//                         <p><span className="text-slate-400">Payment method:</span> {String(activeInvoice.customer?.paymentMethod || "bank").replace(/-/g, " ")}</p>
//                       </div>
//                       {activeInvoice.customer?.notes ? (
//                         <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
//                           <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Customer note</p>
//                           <p className="mt-1 whitespace-pre-wrap">{activeInvoice.customer.notes}</p>
//                         </div>
//                       ) : null}
//                     </div>

//                     <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                       <h3 className="text-sm font-semibold text-slate-900">Payment summary</h3>
//                       <div className="mt-3 space-y-1.5 text-sm text-slate-700">
//                         <div className="flex justify-between"><span className="text-slate-400">Product subtotal</span><span>{formatCurrency(activeInvoice.productSubtotal || activeInvoice.subtotal)}</span></div>
//                         <div className="flex justify-between"><span className="text-slate-400">VAT ({Number(activeInvoice.vatRate || 0)}%)</span><span>{formatCurrency(activeInvoice.vatAmount)}</span></div>
//                         <div className="flex justify-between"><span className="text-slate-400">Discount ({Number(activeInvoice.discountRate || 0)}%)</span><span>- {formatCurrency(activeInvoice.discountAmount)}</span></div>
//                         <div className="flex justify-between"><span className="text-slate-400">Shipping</span><span>{formatCurrency(activeInvoice.shippingCost)}</span></div>
//                         <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
//                           <span>Total</span><span>{formatCurrency(activeInvoice.total)}</span>
//                         </div>
//                         <div className="flex justify-between"><span className="text-slate-400">Paid</span><span>{formatCurrency(activeInvoice.paidAmount)}</span></div>
//                         <div className="flex justify-between"><span className="text-slate-400">Balance due</span><span className="font-semibold text-slate-900">{formatCurrency(activeInvoice.balanceDue)}</span></div>
//                       </div>
//                     </div>

//                     {activeInvoiceItems.length > 0 ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Products ({activeInvoiceItems.length})</h3>
//                         <div className="mt-3 space-y-3">
//                           {activeInvoiceItems.map((item, index) => {
//                             const imageUrl = getImageUrl(item.image);
//                             return (
//                               <div key={`${item.productId || "item"}-${index}`} className="flex gap-3 rounded-2xl border border-slate-200 p-3">
//                                 <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
//                                   {imageUrl ? (
//                                     <img src={imageUrl} alt={item.title || item.name} className="h-full w-full object-cover" />
//                                   ) : (
//                                     <div className="flex h-full w-full items-center justify-center text-slate-400">
//                                       <Package className="h-5 w-5" />
//                                     </div>
//                                   )}
//                                 </div>
//                                 <div className="min-w-0 flex-1">
//                                   <div className="flex items-start justify-between gap-2">
//                                     <p className="truncate text-sm font-semibold text-slate-900">{item.title || item.name}</p>
//                                     <p className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(item.lineTotal)}</p>
//                                   </div>
//                                   <div className="mt-1 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
//                                     {item.brand ? <p>Brand: {item.brand}</p> : null}
//                                     {item.pattern ? <p>Pattern: {item.pattern}</p> : null}
//                                     {item.size ? <p>Size: {item.size}</p> : null}
//                                     {item.ply ? <p>Ply: {item.ply}</p> : null}
//                                   </div>
//                                   <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-slate-600 sm:grid-cols-4">
//                                     <p>Qty: {Number(item.quantity || 0)}</p>
//                                     <p>Unit: {formatCurrency(item.unitPrice)}</p>
//                                     <p>Disc: {formatCurrency(item.discount)}</p>
//                                     <p className="sm:text-right">Line: {formatCurrency(item.lineTotal)}</p>
//                                   </div>
//                                 </div>
//                               </div>
//                             );
//                           })}
//                         </div>
//                       </div>
//                     ) : null}
//                   </section>

//                   <aside className="space-y-5">
//                     {activeInvoice.bankDetails ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Bank details</h3>
//                         <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.bankDetails}</p>
//                       </div>
//                     ) : null}

//                     {activeInvoice.notes ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Invoice notes</h3>
//                         <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.notes}</p>
//                       </div>
//                     ) : null}

//                     {activeInvoice.extraNotes ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Extra notes</h3>
//                         <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.extraNotes}</p>
//                       </div>
//                     ) : null}

//                     {activeInvoice.termsAndConditions ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Terms &amp; Conditions</h3>
//                         <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.termsAndConditions}</p>
//                       </div>
//                     ) : null}

//                     {activeInvoice.additionalMessages ? (
//                       <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                         <h3 className="text-sm font-semibold text-slate-900">Additional messages</h3>
//                         <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.additionalMessages}</p>
//                       </div>
//                     ) : null}

//                     <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
//                       <h3 className="text-sm font-semibold text-slate-900">Reference</h3>
//                       <div className="mt-2 space-y-1 text-sm text-slate-600">
//                         <p><span className="text-slate-400">Inquiry:</span> {activeInvoice.inquiryId}</p>
//                         <p><span className="text-slate-400">Invoice #:</span> {activeInvoice.invoiceNumber}</p>
//                         <p><span className="text-slate-400">Issued at:</span> {new Date(activeInvoice.issuedAt || activeInvoice.createdAt).toLocaleString()}</p>
//                         {activeInvoice.createdAt ? <p><span className="text-slate-400">Created at:</span> {new Date(activeInvoice.createdAt).toLocaleString()}</p> : null}
//                       </div>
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
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import DashboardPageHeader from "@/components/Dashboard/DashboardPageHeader";
import { useAuth } from "@/context/AuthContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import { deleteInvoice, downloadInvoicePdf, getAllInvoices } from "@/services/orderFlowService";
import { ChevronDown, Download, Eye, Filter, Package, Pencil, Search, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

const paymentStatusLabel = {
  due: "Due",
  unpaid: "Unpaid",
  partial: "Partial",
  full: "Full",
  paid: "Full",
};

const paymentStatusStyles = {
  due: "bg-amber-100 text-amber-800",
  unpaid: "bg-rose-100 text-rose-800",
  partial: "bg-orange-100 text-orange-800",
  full: "bg-emerald-100 text-emerald-800",
  paid: "bg-emerald-100 text-emerald-800",
};

const statusPriority = {
  due: 0,
  unpaid: 1,
  partial: 2,
  full: 3,
  paid: 3,
};

const formatCurrency = (value) => `$${Number(value || 0).toFixed(2)}`;

const getImageUrl = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;
  if (typeof image === "object") return image.url || image.src || "";
  return "";
};

const normalizeInvoiceStatus = (status) => {
  const normalized = String(status || "unpaid").trim().toLowerCase();
  return normalized === "paid" ? "full" : normalized;
};

const parseMetaLine = (text, label) => {
  if (!text) return "";
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = String(text).match(new RegExp(`(?:^|\\n)${escaped}:\\s*(.+)`, "i"));
  return match?.[1]?.trim() || "";
};

const formatDateLabel = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export default function AdminInvoicesPage() {
  const router = useRouter();
  const { userProfile } = useAuth();
  const role = normalizeRole(userProfile?.role);
  const isStaff = role === "admin" || role === "moderator";
  const isAdmin = role === "admin";
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [expandedInvoiceId, setExpandedInvoiceId] = useState(null);

  const toggleInvoiceExpand = (invoiceId) => {
    setExpandedInvoiceId((prev) => (prev === invoiceId ? null : invoiceId));
  };

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const data = await getAllInvoices();
      setInvoices(data.invoices || []);
    } catch (error) {
      toast.error(error.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isStaff) {
      loadInvoices();
    } else {
      setLoading(false);
    }
  }, [isStaff]);

  const handleDownloadPdf = async (invoice) => {
    try {
      const blob = await downloadInvoicePdf(invoice.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${invoice.invoiceNumber || "invoice"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.message || "Failed to download PDF");
    }
  };

  const handleDelete = async (invoice) => {
    if (!confirm(`Delete invoice ${invoice.invoiceNumber}?`)) {
      return;
    }

    try {
      setDeletingId(invoice.id);
      const result = await deleteInvoice(invoice.id);
      toast.success(result.message || "Invoice deleted");
      await loadInvoices();
    } catch (error) {
      toast.error(error.message || "Failed to delete invoice");
    } finally {
      setDeletingId("");
    }
  };

  const handleEdit = (invoice) => {
    router.push(`/dashboard/invoices/edit?invoiceId=${encodeURIComponent(invoice.id)}`);
  };

  const filteredInvoices = useMemo(() => {
    const list = invoices.map((invoice) => ({
      ...invoice,
      normalizedStatus: normalizeInvoiceStatus(invoice.paymentStatus),
    }));

    const statusFiltered = statusFilter === "all" ? list : list.filter((invoice) => invoice.normalizedStatus === statusFilter);

    const term = searchTerm.trim().toLowerCase();
    const searchFiltered = term
      ? statusFiltered.filter((invoice) => {
          const haystack = [
            invoice.invoiceNumber,
            invoice.customer?.name,
            invoice.customer?.email,
            invoice.customer?.companyName,
            invoice.customer?.phone,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(term);
        })
      : statusFiltered;

    const fromTime = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toTime = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    const dateFiltered = searchFiltered.filter((invoice) => {
      const rawDate = invoice.issuedAt || invoice.createdAt;
      const time = rawDate ? new Date(rawDate).getTime() : NaN;
      if (Number.isNaN(time)) return true;
      if (fromTime !== null && time < fromTime) return false;
      if (toTime !== null && time > toTime) return false;
      return true;
    });

    return [...dateFiltered].sort((left, right) => {
      if (sortBy === "status") {
        const diff = (statusPriority[left.normalizedStatus] ?? 99) - (statusPriority[right.normalizedStatus] ?? 99);
        if (diff !== 0) return diff;
      }

      return new Date(right.issuedAt || right.createdAt) - new Date(left.issuedAt || left.createdAt);
    });
  }, [invoices, sortBy, statusFilter, searchTerm, dateFrom, dateTo]);

  const totalBalance = useMemo(
    () => filteredInvoices.reduce((sum, invoice) => sum + Number(invoice.balanceDue || 0), 0),
    [filteredInvoices]
  );

  const activeInvoiceItems = activeInvoice?.items || [];
  const activeInvoiceStatus = activeInvoice ? normalizeInvoiceStatus(activeInvoice.paymentStatus) : "";
  const activeIssueDate =
    (activeInvoice && parseMetaLine(activeInvoice.notes, "Issue Date")) ||
    activeInvoice?.issuedAt ||
    activeInvoice?.createdAt;
  const activeValidityDate =
    (activeInvoice && parseMetaLine(activeInvoice.notes, "Validity Date")) || "";

  if (!isStaff) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-2xl font-bold text-slate-900">Invoice Management</h1>
          <p className="mt-2 text-slate-600">Only admin/moderator can access the invoice management route.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 [color-scheme:light]">
        {/* <DashboardPageHeader
          title="Invoice Management"
          subtitle="Search, filter, and inspect every invoice."
        /> */}

        <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 text-white shadow-xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.3em] text-teal-200/80">Admin billing</p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Invoice Management</h1>
              <p className="mt-3 text-sm leading-6 text-slate-200 md:text-base">
                Review every sent invoice, search by customer or number, filter by date, download PDFs, edit, or delete.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm">
              <div>
                <div className="text-slate-300">Count</div>
                <div className="text-lg font-semibold">{filteredInvoices.length}</div>
              </div>
              <div>
                <div className="text-slate-300">Balance</div>
                <div className="text-lg font-semibold">{formatCurrency(totalBalance)}</div>
              </div>
            
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-2 text-slate-900">
            <Filter className="h-5 w-5 text-teal-600" />
            <div>
              <h2 className="text-lg font-semibold">Search, filter and sort</h2>
              <p className="text-sm text-slate-600">Find invoices by number, customer name, or email. Filter by created date range.</p>
            </div>
          </div>

          {/* Search bar on top */}
          <div className="mt-4 space-y-3">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-teal-500">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search invoice no, customer name or email"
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

            {/* Other filters on 2nd line */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
                <option value="all">All statuses</option>
                {/* <option value="due">Due</option> */}
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial Paid</option>
                <option value="full">Full Paid</option>
              </select>

              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500">
                <option value="newest">Sort: Newest</option>
                <option value="status">Sort: Payment status</option>
              </select>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <span className="text-xs font-medium text-slate-500">From</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                <span className="text-xs font-medium text-slate-500">To</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setSortBy("newest");
                  setDateFrom("");
                  setDateTo("");
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">Loading invoices...</div>
        ) : filteredInvoices.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-slate-600 shadow-sm ring-1 ring-slate-200">No invoices found.</div>
        ) : (
          <div className="grid gap-4">
            {filteredInvoices.map((invoice) => {
              const normalizedStatus = invoice.normalizedStatus;
              const isExpanded = expandedInvoiceId === invoice.id;

              return (
                <article key={invoice.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                  <div className="space-y-4 p-5 lg:hidden">
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{invoice.invoiceNumber}</p>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${paymentStatusStyles[normalizedStatus] || "bg-slate-100 text-slate-700"}`}>
                        {paymentStatusLabel[normalizedStatus] || normalizedStatus}
                      </span>
                    </div>
                    <div>
                      <p className="truncate text-sm font-normal text-slate-700">{invoice.customer?.name || "N/A"}</p>
                      <p className="truncate text-xs text-slate-500">{invoice.customer?.email || ""}</p>
                    </div>
                    <div className="flex shrink-0 gap-2 flex-nowrap overflow-x-auto">
                      <button
                        type="button"
                        onClick={() => setActiveInvoice(invoice)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-teal-700 sm:px-4"
                      >
                        <Eye className="h-4 w-4" />
                        <span className="hidden sm:inline">View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(invoice)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-2.5 text-sm font-medium text-white hover:bg-amber-600 sm:px-4"
                      >
                        <Pencil className="h-4 w-4" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadPdf(invoice)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
                      >
                        <Download className="h-4 w-4" />
                        <span className="hidden sm:inline">PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInvoiceExpand(invoice.id)}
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
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Invoice ID</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900 break-all">{invoice.invoiceNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Customer</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{invoice.customer?.name || "N/A"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Email</p>
                        <p className="mt-1 text-sm text-slate-700 break-all">{invoice.customer?.email || "Not provided"}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Price</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(invoice.total)}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Date</p>
                        <p className="mt-1 text-sm text-slate-700">{new Date(invoice.issuedAt || invoice.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Method</p>
                        <p className="mt-1 text-sm text-slate-700 capitalize">{String(invoice.customer?.paymentMethod || "bank").replace(/-/g, " ")}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Paid</p>
                        <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentStatusStyles[normalizedStatus] || "bg-slate-100 text-slate-700"}`}>
                          {paymentStatusLabel[normalizedStatus] || normalizedStatus}
                        </span>
                      </div>
                      <div className="flex flex-wrap justify-start gap-2 lg:justify-end">
                        <button
                          type="button"
                          onClick={() => setActiveInvoice(invoice)}
                          className="inline-flex items-center justify-center rounded-lg bg-teal-600 p-2 text-white hover:bg-teal-700"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(invoice)}
                          className="inline-flex items-center justify-center rounded-lg bg-amber-500 p-2 text-white hover:bg-amber-600"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(invoice)}
                          className="inline-flex items-center justify-center rounded-lg bg-slate-950 p-2 text-white hover:bg-slate-800"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(invoice)}
                            disabled={deletingId === invoice.id}
                            className="inline-flex items-center justify-center rounded-lg bg-rose-600 p-2 text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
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

        {activeInvoice ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl">
              {/* Header */}
              <div className="border-b border-slate-200 bg-white px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.25em] text-teal-600">Invoice detail</p>
                    <h2 className="mt-1 truncate text-2xl font-semibold text-slate-900">{activeInvoice.invoiceNumber}</h2>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(activeInvoice)}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600 sm:px-4"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf(activeInvoice)}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 sm:px-4"
                    >
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveInvoice(null)}
                      className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                      aria-label="Close"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Meta strip */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className={`rounded-full px-3 py-1 font-semibold ${paymentStatusStyles[activeInvoiceStatus] || "bg-slate-100 text-slate-700"}`}>
                    {paymentStatusLabel[activeInvoiceStatus] || activeInvoiceStatus}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                    Issue date: {formatDateLabel(activeIssueDate)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                    Validity: {formatDateLabel(activeValidityDate)}
                  </span>
                  <span className="rounded-full bg-slate-900 px-3 py-1 font-semibold text-white">
                    Total: {formatCurrency(activeInvoice.total)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
                    Currency: {activeInvoice.currency || "USD"}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-6 py-6">
                <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
                  <section className="space-y-5">
                    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900">Customer Details</h3>
                      <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                        <p><span className="text-slate-400">Name:</span> {activeInvoice.customer?.name || "—"}</p>
                        <p><span className="text-slate-400">Company:</span> {activeInvoice.customer?.companyName || "—"}</p>
                        <p><span className="text-slate-400">Email:</span> {activeInvoice.customer?.email || "—"}</p>
                        <p><span className="text-slate-400">Phone:</span> {activeInvoice.customer?.phone || "—"}</p>
                        <p className="sm:col-span-2"><span className="text-slate-400">Address:</span> {activeInvoice.customer?.address || "—"}</p>
                        <p><span className="text-slate-400">City:</span> {activeInvoice.customer?.city || "—"}</p>
                        <p><span className="text-slate-400">State/Zone:</span> {activeInvoice.customer?.state || activeInvoice.customer?.zone || "—"}</p>
                        <p><span className="text-slate-400">Zip:</span> {activeInvoice.customer?.zipCode || "—"}</p>
                        <p><span className="text-slate-400">Payment method:</span> {String(activeInvoice.customer?.paymentMethod || "bank").replace(/-/g, " ")}</p>
                      </div>
                    </div>

                    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900">Payment summary</h3>
                      <div className="mt-3 space-y-1.5 text-sm text-slate-700">
                        <div className="flex justify-between"><span className="text-slate-400">Product subtotal</span><span>{formatCurrency(activeInvoice.productSubtotal || activeInvoice.subtotal)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">VAT ({Number(activeInvoice.vatRate || 0)}%)</span><span>{formatCurrency(activeInvoice.vatAmount)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Discount ({Number(activeInvoice.discountRate || 0)}%)</span><span>- {formatCurrency(activeInvoice.discountAmount)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Shipping</span><span>{formatCurrency(activeInvoice.shippingCost)}</span></div>
                        <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                          <span>Total</span><span>{formatCurrency(activeInvoice.total)}</span>
                        </div>
                        <div className="flex justify-between"><span className="text-slate-400">Paid</span><span>{formatCurrency(activeInvoice.paidAmount)}</span></div>
                        <div className="flex justify-between"><span className="text-slate-400">Balance due</span><span className="font-semibold text-slate-900">{formatCurrency(activeInvoice.balanceDue)}</span></div>
                      </div>
                    </div>

                    {activeInvoiceItems.length > 0 ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Products ({activeInvoiceItems.length})</h3>
                        <div className="mt-3 space-y-3">
                          {activeInvoiceItems.map((item, index) => {
                            const imageUrl = getImageUrl(item.image);
                            return (
                              <div key={`${item.productId || "item"}-${index}`} className="flex gap-3 rounded-2xl border border-slate-200 p-3">
                                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
                                  {imageUrl ? (
                                    <img src={imageUrl} alt={item.title || item.name} className="h-full w-full object-cover" />
                                  ) : (
                                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                                      <Package className="h-5 w-5" />
                                    </div>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="truncate text-sm font-semibold text-slate-900">{item.title || item.name}</p>
                                    <p className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(item.lineTotal)}</p>
                                  </div>
                                  <div className="mt-1 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                                    {item.brand ? <p>Brand: {item.brand}</p> : null}
                                    {item.pattern ? <p>Pattern: {item.pattern}</p> : null}
                                    {item.size ? <p>Size: {item.size}</p> : null}
                                    {item.ply ? <p>Ply: {item.ply}</p> : null}
                                  </div>
                                  <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-slate-600 sm:grid-cols-4">
                                    <p>Qty: {Number(item.quantity || 0)}</p>
                                    <p>Unit: {formatCurrency(item.unitPrice)}</p>
                                    <p>Disc: {formatCurrency(item.discount)}</p>
                                    <p className="sm:text-right">Line: {formatCurrency(item.lineTotal)}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </section>

                  <aside className="space-y-5">
                    {activeInvoice.customer?.notes ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Customer note</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.customer.notes}</p>
                      </div>
                    ) : null}

                    {activeInvoice.bankDetails ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Bank details</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.bankDetails}</p>
                      </div>
                    ) : null}

                    {activeInvoice.notes ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Invoice notes</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.notes}</p>
                      </div>
                    ) : null}

                    {activeInvoice.extraNotes ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Extra notes</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.extraNotes}</p>
                      </div>
                    ) : null}

                    {activeInvoice.termsAndConditions ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Terms &amp; Conditions</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.termsAndConditions}</p>
                      </div>
                    ) : null}

                    {activeInvoice.additionalMessages ? (
                      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                        <h3 className="text-sm font-semibold text-slate-900">Additional messages</h3>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{activeInvoice.additionalMessages}</p>
                      </div>
                    ) : null}

                    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900">Reference</h3>
                      <div className="mt-2 space-y-1 text-sm text-slate-600">
                        <p><span className="text-slate-400">Inquiry:</span> {activeInvoice.inquiryId}</p>
                        <p><span className="text-slate-400">Invoice #:</span> {activeInvoice.invoiceNumber}</p>
                        <p><span className="text-slate-400">Issued at:</span> {new Date(activeInvoice.issuedAt || activeInvoice.createdAt).toLocaleString()}</p>
                        {activeInvoice.createdAt ? <p><span className="text-slate-400">Created at:</span> {new Date(activeInvoice.createdAt).toLocaleString()}</p> : null}
                      </div>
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