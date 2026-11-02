"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/Dashboard/DashboardLayout";
import DashboardPageHeader from "@/components/Dashboard/DashboardPageHeader";
import { deleteUser, getAllUsers } from "@/services/userService";
import { useAuth } from "@/context/AuthContext";
import { normalizeRole } from "@/config/dashboardRoutes";
import {
  Users as UsersIcon,
  Search,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

export default function UsersPage() {
  const router = useRouter();
  const { userProfile } = useAuth();
  const role = normalizeRole(userProfile?.role);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBusinessType, setSelectedBusinessType] = useState("all");
  const [expandedUserIds, setExpandedUserIds] = useState([]);
  const usersPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const fetchUsers = async () => {
    if (role !== "admin") {
      setLoading(false);
      return;
    }

    setLoading(true);
    const result = await getAllUsers({ limit: 200, role: "customer" });
    if (result.success) {
      const customerUsers = (result.users || [])
        .filter((user) => normalizeRole(user.role) === "customer")
        .sort((a, b) =>
          (a.fullName || "").localeCompare(b.fullName || "", undefined, {
            sensitivity: "base",
          })
        );
      setUsers(customerUsers);
      if (result.users.length === 0) {
        toast.error("No users found in database");
      }
    } else {
      toast.error(result.message || "Failed to load users.");
      setUsers([]);
    }
    setLoading(false);
  };

  const handleDeleteCustomer = async (firebaseUid) => {
    if (!confirm("Delete this customer permanently?")) {
      return;
    }

    const result = await deleteUser(firebaseUid);
    if (!result.success) {
      toast.error(result.message || "Failed to delete customer");
      return;
    }

    toast.success("Customer deleted");
    setUsers((prev) => prev.filter((item) => item.firebaseUid !== firebaseUid));
  };

  const handleEditCustomer = (user) => {
    if (!user?.firebaseUid) {
      toast.error("Invalid user for editing");
      return;
    }
    router.push(`/dashboard/settings?userId=${encodeURIComponent(user.firebaseUid)}`);
  };

  const handleViewCustomer = (user) => {
    if (!user?.firebaseUid) {
      toast.error("Invalid user for view");
      return;
    }
    router.push(`/dashboard/settings?userId=${encodeURIComponent(user.firebaseUid)}&mode=view`);
  };

  const toggleExpandUser = (userId) => {
    setExpandedUserIds((current) =>
      current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]
    );
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.whatsappNumber?.includes(searchTerm);

    const matchesBusinessType =
      selectedBusinessType === "all" || user.businessType === selectedBusinessType;

    return matchesSearch && matchesBusinessType;
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <DashboardLayout>
      {role !== "admin" ? (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-800">Access Denied</h1>
          <p className="text-gray-600 mt-2">Only admins can access customer management.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <DashboardPageHeader
            title="Customer List"
            subtitle="Search, view, and manage customers with improved mobile layout."
          />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex flex-wrap items-center gap-2">
                <UsersIcon className="w-8 h-8 text-teal-600" />
                Customer A-Z
              </h1>
              <p className="text-gray-600 mt-1">View and manage all customer accounts in alphabetical order</p>
            </div>
            <div className="bg-teal-600 text-white px-6 py-3 rounded-lg shadow-md w-full lg:w-auto">
              <p className="text-sm font-medium">Total: {filteredUsers.length}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone, company..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white text-gray-900"
                />
              </div>

              <select
                value={selectedBusinessType}
                onChange={(e) => {
                  setSelectedBusinessType(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white text-gray-900"
              >
                <option value="all">All Business Types</option>
                <option value="Wholesaler">Wholesaler</option>
                <option value="Retailer">Retailer</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              </div>
            ) : currentUsers.length === 0 ? (
              <div className="text-center py-12">
                <UsersIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No users found</p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:hidden p-4">
                  {currentUsers.map((user) => (
                    <div key={user.id} className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold">
                              {user.fullName?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-gray-900 truncate">{user.fullName || "N/A"}</div>
                              <div className="text-sm break-all text-gray-500">{user.email || "N/A"}</div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 items-center">
                            <button
                              onClick={() => handleEditCustomer(user)}
                              className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                              title="Edit User"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleViewCustomer(user)}
                              className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => toggleExpandUser(user.id)}
                              className="inline-flex items-center justify-center rounded-lg border border-teal-300 px-3 py-2 text-xs text-teal-700 hover:bg-teal-50"
                              title={expandedUserIds.includes(user.id) ? "Collapse" : "Expand details"}
                            >
                              {expandedUserIds.includes(user.id) ? "Collapse" : "Expand"}
                            </button>
                            <button
                              onClick={() => handleDeleteCustomer(user.firebaseUid)}
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-xs text-red-700 hover:bg-red-50"
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-4 grid gap-2 text-sm text-gray-700">
                          <div><span className="font-medium">Company:</span> {user.companyName || "N/A"}</div>
                          <div><span className="font-medium">Contact:</span> {user.whatsappNumber || "N/A"}</div>
                          <div>
                            <span className="font-medium">Type:</span>{" "}
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              user.businessType === "Wholesaler"
                                ? "bg-purple-100 text-purple-800"
                                : user.businessType === "Retailer"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                            }`}>
                              {user.businessType || "Other"}
                            </span>
                          </div>
                        </div>
                        {expandedUserIds.includes(user.id) ? (
                          <div className="mt-4 space-y-2 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
                            <div><span className="font-medium">Location:</span> {user.country || "N/A"}</div>
                            <div><span className="font-medium">Joined:</span> {formatDate(user.createdAt)}</div>
                            {user.whatsappNumber ? (
                              <a href={`https://wa.me/${user.whatsappNumber}`} target="_blank" rel="noreferrer" className="text-xs text-green-600 hover:text-green-700">
                                WhatsApp chat
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                  ))}
                </div>
                <div className="overflow-x-auto hidden sm:block">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Company</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Contact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Business Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Joined</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-normal break-words">
                            <div className="flex items-center">
                              <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold">
                                {user.fullName?.charAt(0).toUpperCase() || "U"}
                              </div>
                              <div className="ml-4 min-w-0">
                                <div className="text-sm font-medium text-gray-900 truncate">{user.fullName || "N/A"}</div>
                                <div className="text-sm break-all text-gray-500">{user.email || "N/A"}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-normal break-words">
                            <div className="text-sm text-gray-900">{user.companyName || "N/A"}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-normal break-words">
                            <div className="text-sm text-gray-900">{user.whatsappNumber || "N/A"}</div>
                            {user.whatsappNumber && (
                              <a href={`https://wa.me/${user.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="text-xs text-green-600 hover:text-green-700">
                                WhatsApp
                              </a>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-normal break-words">
                            <div className="text-sm text-gray-900">{user.country || "N/A"}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-normal break-words">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              user.businessType === "Wholesaler"
                                ? "bg-purple-100 text-purple-800"
                                : user.businessType === "Retailer"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-gray-100 text-gray-800"
                            }`}>
                              {user.businessType || "Other"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditCustomer(user)}
                                className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit User"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleViewCustomer(user)}
                                className="text-teal-600 hover:text-teal-900 p-2 hover:bg-teal-50 rounded-lg transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteCustomer(user.firebaseUid)}
                                className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {!loading && currentUsers.length > 0 && (
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, filteredUsers.length)} of {filteredUsers.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-4 py-2 rounded-lg border transition-colors ${
                        currentPage === page
                          ? "bg-teal-600 text-white border-teal-600"
                          : "border-gray-300 hover:bg-gray-100 text-gray-900"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
