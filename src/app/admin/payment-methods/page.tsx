"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

interface PaymentMethod {
  id: string;
  name: string;
  gateway: string;
  accountNumber: string;
  status: "active" | "inactive" | "maintenance";
  remarks: string;
  isEnabled: boolean;
  minAmount: number;
  maxAmount: number;
  createdAt: string;
}

const PAYMENT_METHODS = ["USDT", "BTC", "Paypal", "UnionPay", "Pioneer", "AliPay", "WeChat Pay", "Yeepay"];

export default function PaymentMethodsAdmin() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<PaymentMethod>>({});
  const [showForm, setShowForm] = useState(false);

  // Fetch payment methods from API
  const fetchPaymentMethods = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/payment-methods");
      let data: { success?: boolean; paymentMethods?: PaymentMethod[]; message?: string; code?: string } = {};
      try {
        data = await res.json();
      } catch {
        toast.error(res.ok ? "Invalid response" : "Database table missing. Run: npx prisma db push (use same DATABASE_URL as Hostinger).");
        return;
      }
      if (data.success && Array.isArray(data.paymentMethods)) {
        setMethods(data.paymentMethods);
      } else {
        toast.error(data.code === "MIGRATIONS_NEEDED" ? "Database table missing. Run: npx prisma db push with the same DATABASE_URL as Hostinger." : (data.message || "Failed to load payment methods"));
      }
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      toast.error("Error fetching payment methods");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentMethods();
  }, []);

  // Initialize a new payment method
  const handleCreate = async (methodName: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please sign in as admin");
        return;
      }

      const res = await fetch("/api/payment-methods", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: methodName,
          gateway: "",
          accountNumber: "",
          status: "active",
          remarks: "",
          isEnabled: true,
          minAmount: 0,
          maxAmount: 999999,
        }),
      });

      let data: { success?: boolean; error?: string; message?: string; code?: string } = {};
      try {
        data = await res.json();
      } catch {
        toast.error(res.status === 503 || res.status === 500 ? "Database table missing. Run: npx prisma db push with the same DATABASE_URL as Hostinger." : "Request failed");
        return;
      }

      if (data.success) {
        toast.success(`${methodName} payment method created`);
        fetchPaymentMethods();
      } else {
        toast.error(data.code === "MIGRATIONS_NEEDED" ? "Database table missing. Run: npx prisma db push with the same DATABASE_URL as Hostinger." : (data.error || data.message || "Failed to create payment method"));
      }
    } catch (error) {
      console.error("Error creating payment method:", error);
      toast.error("Error creating payment method");
    }
  };

  // Start editing
  const handleEdit = (method: PaymentMethod) => {
    setEditingId(method.id);
    setFormData(method);
    setShowForm(true);
  };

  // Save changes
  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`/api/payment-methods/${formData.name}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          gateway: formData.gateway,
          accountNumber: formData.accountNumber,
          status: formData.status,
          remarks: formData.remarks,
          isEnabled: formData.isEnabled,
          minAmount: formData.minAmount,
          maxAmount: formData.maxAmount,
        }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Payment method updated successfully");
        setEditingId(null);
        setFormData({});
        setShowForm(false);
        fetchPaymentMethods();
      } else {
        toast.error(data.error || "Failed to update payment method");
      }
    } catch (error) {
      console.error("Error updating payment method:", error);
      toast.error("Error updating payment method");
    }
  };

  // Delete payment method
  const handleDelete = async (methodName: string) => {
    if (!confirm(`Are you sure you want to delete ${methodName}?`)) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`/api/payment-methods/${methodName}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Payment method deleted successfully");
        fetchPaymentMethods();
      } else {
        toast.error(data.error || "Failed to delete payment method");
      }
    } catch (error) {
      console.error("Error deleting payment method:", error);
      toast.error("Error deleting payment method");
    }
  };

  const existingMethods = methods.map((m) => m.name);
  const availableMethods = PAYMENT_METHODS.filter((m) => !existingMethods.includes(m));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-400">Loading payment methods...</p>
      </div>
    );
  }

  const handleSeedDefaults = async () => {
    try {
      const res = await fetch("/api/init/payment-methods");
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        toast.success(data.message || "Default payment methods created.");
        fetchPaymentMethods();
      } else {
        toast.error(data.message || data.error || "Failed to seed payment methods");
      }
    } catch {
      toast.error("Failed to seed payment methods");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8">Payment Methods Management</h1>

        {/* Add New Payment Method */}
        {availableMethods.length > 0 && (
          <div className="bg-[#0B0F19] rounded-lg border border-white/10 p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-white mb-3 sm:mb-4">Add New Payment Method</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {availableMethods.map((method) => (
                <button
                  key={method}
                  onClick={() => handleCreate(method)}
                  className="min-h-[44px] px-3 sm:px-4 py-2.5 sm:py-2 bg-cyan-400 text-black font-semibold rounded-lg hover:bg-cyan-500 transition text-sm sm:text-base"
                >
                  Add {method}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Seed defaults when empty */}
        {methods.length === 0 && (
          <div className="bg-[#0B0F19] rounded-lg border border-white/10 p-4 sm:p-6 mb-6">
            <p className="text-gray-400 text-sm sm:text-base mb-3">No payment methods yet. Add one above or seed defaults (USDT, BTC, Paypal, etc.).</p>
            <button
              type="button"
              onClick={handleSeedDefaults}
              className="min-h-[44px] px-4 py-2.5 bg-cyan-500/20 text-cyan-400 font-semibold rounded-lg hover:bg-cyan-500/30 transition border border-cyan-400/30"
            >
              Seed default payment methods
            </button>
          </div>
        )}

        {/* Payment Methods: cards on mobile, table on desktop */}
        <div className="bg-[#0B0F19] rounded-lg border border-white/10 overflow-hidden">
          {methods.length === 0 ? null : (
            <>
              {/* Mobile: card list */}
              <div className="md:hidden divide-y divide-white/10">
                {methods.map((method) => (
                  <div key={method.id} className="p-4">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-white font-semibold">{method.name}</span>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${method.status === "active" ? "bg-green-400/20 text-green-400" : method.status === "inactive" ? "bg-red-400/20 text-red-400" : "bg-yellow-400/20 text-yellow-400"}`}>{method.status}</span>
                    </div>
                    <p className="text-gray-400 text-xs truncate mb-1">Gateway: {method.gateway || "-"}</p>
                    <p className="text-gray-300 text-sm truncate mb-3">Account: {method.accountNumber || "-"}</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(method)} className="min-h-[40px] flex-1 px-3 py-2 bg-blue-400 text-white text-sm font-semibold rounded hover:bg-blue-500 transition">Edit</button>
                      <button onClick={() => handleDelete(method.name)} className="min-h-[40px] flex-1 px-3 py-2 bg-red-400 text-white text-sm font-semibold rounded hover:bg-red-500 transition">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop: table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full min-w-[640px]">
                  <thead className="bg-[#151B2D] border-b border-white/10">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Name</th>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Gateway</th>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Account</th>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Status</th>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Enabled</th>
                      <th className="px-4 lg:px-6 py-3 text-left text-white font-semibold text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {methods.map((method) => (
                      <tr key={method.id} className="border-b border-white/5 hover:bg-white/5 transition">
                        <td className="px-4 lg:px-6 py-3 text-white font-semibold">{method.name}</td>
                        <td className="px-4 lg:px-6 py-3 text-gray-300 truncate max-w-[120px]">{method.gateway || "-"}</td>
                        <td className="px-4 lg:px-6 py-3 text-gray-300 truncate max-w-[140px]">{method.accountNumber || "-"}</td>
                        <td className="px-4 lg:px-6 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${method.status === "active" ? "bg-green-400/20 text-green-400" : method.status === "inactive" ? "bg-red-400/20 text-red-400" : "bg-yellow-400/20 text-yellow-400"}`}>{method.status}</span>
                        </td>
                        <td className="px-4 lg:px-6 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${method.isEnabled ? "bg-green-400/20 text-green-400" : "bg-red-400/20 text-red-400"}`}>{method.isEnabled ? "Yes" : "No"}</span>
                        </td>
                        <td className="px-4 lg:px-6 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(method)} className="min-h-[36px] px-3 py-1.5 bg-blue-400 text-white text-sm font-semibold rounded hover:bg-blue-500 transition">Edit</button>
                            <button onClick={() => handleDelete(method.name)} className="min-h-[36px] px-3 py-1.5 bg-red-400 text-white text-sm font-semibold rounded hover:bg-red-500 transition">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Edit Form Modal */}
        {showForm && editingId && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto">
            <div className="bg-[#0B0F19] border border-white/10 rounded-lg p-4 sm:p-6 md:p-8 max-w-2xl w-full my-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
              <h2 className="text-2xl font-bold text-white mb-6">Edit {formData.name}</h2>

              <div className="space-y-4">
                {/* Gateway Name */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">
                    Gateway Name
                  </label>
                  <input
                    type="text"
                    value={formData.gateway || ""}
                    onChange={(e) => setFormData({ ...formData, gateway: e.target.value })}
                    placeholder="e.g., Tron Network, Bitcoin Mainnet, PayPal Inc"
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-400 outline-none"
                  />
                </div>

                {/* Account Number */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">
                    Account Number / Wallet Address
                  </label>
                  <input
                    type="text"
                    value={formData.accountNumber || ""}
                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                    placeholder="e.g., Wallet address or account number"
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-400 outline-none"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">Status</label>
                  <select
                    value={formData.status || "active"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as "active" | "inactive" | "maintenance",
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-cyan-400 outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>

                {/* Is Enabled */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="isEnabled"
                    checked={formData.isEnabled || true}
                    onChange={(e) => setFormData({ ...formData, isEnabled: e.target.checked })}
                    className="w-5 h-5 rounded cursor-pointer"
                  />
                  <label htmlFor="isEnabled" className="text-gray-300 font-semibold cursor-pointer">
                    Enable for Deposits
                  </label>
                </div>

                {/* Min Amount */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">
                    Minimum Amount
                  </label>
                  <input
                    type="number"
                    value={formData.minAmount || 0}
                    onChange={(e) => setFormData({ ...formData, minAmount: Number(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-cyan-400 outline-none"
                  />
                </div>

                {/* Max Amount */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">
                    Maximum Amount
                  </label>
                  <input
                    type="number"
                    value={formData.maxAmount || 999999}
                    onChange={(e) => setFormData({ ...formData, maxAmount: Number(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:border-cyan-400 outline-none"
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-gray-300 text-sm font-semibold mb-2">
                    Remarks / Notes
                  </label>
                  <textarea
                    value={formData.remarks || ""}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    placeholder="Add any additional notes or remarks"
                    rows={4}
                    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-cyan-400 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={handleSave}
                  className="flex-1 px-4 py-3 bg-cyan-400 text-black font-semibold rounded-lg hover:bg-cyan-500 transition"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({});
                  }}
                  className="flex-1 px-4 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
