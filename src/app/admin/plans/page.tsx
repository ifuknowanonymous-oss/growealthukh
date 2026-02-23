"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Link from "next/link";

// Prevent static generation - uses client-side hooks
export const dynamic = 'force-dynamic';

type Plan = {
  id: string;
  name: string;
  description: string;
  stock: string;
  minInvestment: number;
  profitPercentage: number;
  durationDays: number;
  isActive: boolean;
  createdAt: string;
};

export default function AdminPlans() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddingPlan, setIsAddingPlan] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    stock: "",
    minInvestment: 0,
    profitPercentage: 0,
    durationDays: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !isAdmin) {
      router.push("/admin/login");
      return;
    }

    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const res = await fetch("/api/admin/plans");
      const data = await res.json();
      if (res.ok) {
        setPlans(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      toast.error("Failed to fetch plans");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "name" || name === "description" || name === "stock" ? value : parseFloat(value),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.stock || !formData.minInvestment || !formData.profitPercentage) {
      toast.error("Please fill all required fields");
      return;
    }

    setProcessingId("new");
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("/api/admin/plans", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to create plan");
        return;
      }

      toast.success("Plan created successfully");
      setFormData({
        name: "",
        description: "",
        stock: "",
        minInvestment: 0,
        profitPercentage: 0,
        durationDays: 0,
      });
      setIsAddingPlan(false);
      fetchPlans();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

  const togglePlanStatus = async (planId: string, currentStatus: boolean) => {
    const token = localStorage.getItem("token");
    setProcessingId(planId);

    try {
      const res = await fetch("/api/admin/plans", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          planId,
          isActive: !currentStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to update plan");
        return;
      }

      toast.success("Plan status updated");
      fetchPlans();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

  const deletePlan = async (planId: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;

    const token = localStorage.getItem("token");
    setProcessingId(planId);

    try {
      const res = await fetch("/api/admin/plans", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to delete plan");
        return;
      }

      toast.success("Plan deleted successfully");
      fetchPlans();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0e27]">
      {/* Header */}
      <header className="bg-[#0B0F19] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <Link href="/admin/dashboard" className="text-cyan-400 hover:underline text-sm mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-white">Manage Investment Plans</h1>
          </div>
          <button
            onClick={() => setIsAddingPlan(!isAddingPlan)}
            className="px-4 py-2 rounded-lg bg-cyan-400 text-black font-semibold hover:bg-cyan-500 transition"
          >
            {isAddingPlan ? "Cancel" : "+ Add New Plan"}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {isAddingPlan && (
          <div className="bg-[#0B0F19] border border-white/10 rounded-xl p-8 mb-8">
            <h2 className="text-xl font-bold text-white mb-6">Create New Investment Plan</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input
                type="text"
                name="name"
                placeholder="Plan Name (e.g., Apple Stock Plan)"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <input
                type="text"
                name="stock"
                placeholder="Stock Symbol (e.g., AAPL)"
                value={formData.stock}
                onChange={handleInputChange}
                required
                className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <input
                type="number"
                name="minInvestment"
                placeholder="Minimum Investment ($)"
                value={formData.minInvestment}
                onChange={handleInputChange}
                required
                className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <input
                type="number"
                name="profitPercentage"
                placeholder="Profit Percentage (%)"
                value={formData.profitPercentage}
                onChange={handleInputChange}
                required
                className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <input
                type="number"
                name="durationDays"
                placeholder="Duration (days)"
                value={formData.durationDays}
                onChange={handleInputChange}
                className="rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <textarea
                name="description"
                placeholder="Plan Description"
                value={formData.description}
                onChange={handleInputChange}
                className="col-span-2 rounded-lg bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-cyan-400 text-white"
              />

              <button
                type="submit"
                disabled={processingId === "new"}
                className="col-span-2 bg-cyan-400 text-black font-semibold py-3 rounded-lg hover:bg-cyan-500 transition disabled:opacity-50"
              >
                {processingId === "new" ? "Creating..." : "Create Plan"}
              </button>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-[#0B0F19] border border-white/10 rounded-xl p-6">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="text-sm text-gray-400 mt-1">{plan.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                <div>
                  <p className="text-gray-400">Stock</p>
                  <p className="text-white font-semibold">{plan.stock}</p>
                </div>
                <div>
                  <p className="text-gray-400">Min Investment</p>
                  <p className="text-white font-semibold">${plan.minInvestment}</p>
                </div>
                <div>
                  <p className="text-gray-400">Profit</p>
                  <p className="text-green-400 font-semibold">{plan.profitPercentage}%</p>
                </div>
                <div>
                  <p className="text-gray-400">Duration</p>
                  <p className="text-white font-semibold">{plan.durationDays} days</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => togglePlanStatus(plan.id, plan.isActive)}
                  disabled={processingId === plan.id}
                  className={`flex-1 py-2 rounded-lg font-semibold transition disabled:opacity-50 ${
                    plan.isActive
                      ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                  }`}
                >
                  {processingId === plan.id ? "..." : plan.isActive ? "Disable" : "Enable"}
                </button>
                <button
                  onClick={() => deletePlan(plan.id)}
                  disabled={processingId === plan.id}
                  className="flex-1 py-2 rounded-lg font-semibold bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 transition disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {plans.length === 0 && !isAddingPlan && (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No plans created yet</p>
            <button
              onClick={() => setIsAddingPlan(true)}
              className="px-6 py-2 rounded-lg bg-cyan-400 text-black font-semibold hover:bg-cyan-500 transition"
            >
              Create First Plan
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
