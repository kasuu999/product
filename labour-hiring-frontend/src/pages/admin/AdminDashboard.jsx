import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiUsers, FiBriefcase, FiFileText, FiActivity, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import { adminService } from "../../services/adminService";
import { getErrorMessage, timeAgo, getStatusColor, getRoleLabel } from "../../utils/helpers";
 
export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await adminService.getDashboardStats();
        setData(res.data || res);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);
 
  const stats = [
    {
      label: "Total Users",
      value: data?.totalUsers ?? 0,
      icon: FiUsers,
      color: "bg-blue-50 text-blue-600",
      to: "/admin/users",
    },
    {
      label: "Total Jobs",
      value: data?.totalJobs ?? 0,
      icon: FiBriefcase,
      color: "bg-emerald-50 text-emerald-600",
      to: "/admin/jobs",
    },
    {
      label: "Applications",
      value: data?.totalApplications ?? 0,
      icon: FiFileText,
      color: "bg-purple-50 text-purple-600",
      to: null,
    },
    {
      label: "Active Jobs",
      value: data?.activeJobs ?? 0,
      icon: FiActivity,
      color: "bg-amber-50 text-amber-600",
      to: null,
    },
  ];
 
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold font-display text-surface-900">Admin Dashboard</h1>
        <p className="text-surface-500 text-sm mt-0.5">Platform overview</p>
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => (
              <div key={s.label} className={`card p-4 ${s.to ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}>
                {s.to ? (
                  <Link to={s.to} className="block">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-surface-500 font-medium">{s.label}</span>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color}`}>
                        <s.icon size={15} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold font-display text-surface-900">{s.value}</p>
                  </Link>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-surface-500 font-medium">{s.label}</span>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color}`}>
                        <s.icon size={15} />
                      </div>
                    </div>
                    <p className="text-2xl font-bold font-display text-surface-900">{s.value}</p>
                  </>
                )}
              </div>
            ))}
          </div>
 
          {/* Recent Users */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="card">
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
                <h2 className="font-semibold text-surface-900">Recent Users</h2>
                <Link to="/admin/users" className="text-xs text-primary-600 flex items-center gap-1 font-medium">
                  View all <FiArrowRight size={12} />
                </Link>
              </div>
              <div className="divide-y divide-surface-50">
                {!data?.recentUsers?.length ? (
                  <div className="py-8 text-center text-sm text-surface-400">No data</div>
                ) : (
                  data.recentUsers.slice(0, 5).map((u) => (
                    <div key={u._id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-surface-800">{u.name}</p>
                        <p className="text-xs text-surface-400">{u.email} · {timeAgo(u.createdAt)}</p>
                      </div>
                      <span className={`badge ${getStatusColor(u.role)}`}>{getRoleLabel(u.role)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
 
            {/* Recent Jobs */}
            <div className="card">
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
                <h2 className="font-semibold text-surface-900">Recent Jobs</h2>
                <Link to="/admin/jobs" className="text-xs text-primary-600 flex items-center gap-1 font-medium">
                  View all <FiArrowRight size={12} />
                </Link>
              </div>
              <div className="divide-y divide-surface-50">
                {!data?.recentJobs?.length ? (
                  <div className="py-8 text-center text-sm text-surface-400">No data</div>
                ) : (
                  data.recentJobs.slice(0, 5).map((j) => (
                    <div key={j._id} className="px-5 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-surface-800">{j.title}</p>
                        <p className="text-xs text-surface-400">{j.location} · {timeAgo(j.createdAt)}</p>
                      </div>
                      <span className={`badge ${j.status === "open" ? "bg-emerald-100 text-emerald-700" : "bg-surface-100 text-surface-500"}`}>
                        {j.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}