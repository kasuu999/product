import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiBriefcase, FiUsers, FiCheckCircle, FiPlusCircle, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";
import { profileService } from "../../services/profileService";
import { getErrorMessage, timeAgo, getStatusColor } from "../../utils/helpers";
 
export default function ContractorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await profileService.getContractorDashboard();
        const dashboard = res.dashboard || res;
        setData({
          totalJobs: dashboard.totalJobs ?? 0,
          activeJobs: dashboard.activeJobs ?? 0,
          totalApplicants: dashboard.totalApplications ?? dashboard.totalApplicants ?? 0,
          totalAccepted: dashboard.totalAccepted ?? 0,
        });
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
      label: "Total Jobs Posted",
      value: data?.totalJobs ?? 0,
      icon: FiBriefcase,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Applicants",
      value: data?.totalApplicants ?? 0,
      icon: FiUsers,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Accepted",
      value: data?.totalAccepted ?? 0,
      icon: FiCheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Active Jobs",
      value: data?.activeJobs ?? 0,
      icon: FiBriefcase,
      color: "bg-amber-50 text-amber-600",
    },
  ];
 
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold font-display text-surface-900">
          Welcome, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-surface-500 text-sm mt-0.5">Manage your job postings and applicants</p>
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => (
              <div key={s.label} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-surface-500 font-medium leading-tight">{s.label}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color}`}>
                    <s.icon size={15} />
                  </div>
                </div>
                <p className="text-2xl font-bold font-display text-surface-900">{s.value}</p>
              </div>
            ))}
          </div>
 
          {/* Recent Applications */}
          <div className="card mb-4">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
              <h2 className="font-semibold text-surface-900">Recent Applications</h2>
              <Link
                to="/contractor/jobs"
                className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 font-medium"
              >
                View jobs <FiArrowRight size={12} />
              </Link>
            </div>
            <div className="divide-y divide-surface-50">
              {!data?.recentApplications?.length ? (
                <div className="py-10 text-center">
                  <p className="text-surface-400 text-sm">No applications received yet</p>
                </div>
              ) : (
                data.recentApplications.slice(0, 6).map((app) => (
                  <div key={app._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">
                        {app.labour?.name || "Applicant"}
                      </p>
                      <p className="text-xs text-surface-400 mt-0.5">
                        Applied for: <span className="text-surface-600">{app.job?.title}</span> · {timeAgo(app.createdAt)}
                      </p>
                    </div>
                    <span className={`badge ${getStatusColor(app.status)}`}>{app.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
 
          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/contractor/jobs/create"
              className="card p-4 hover:shadow-md transition-shadow group flex items-center gap-3 border-dashed border-2 border-surface-200 hover:border-primary-300"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600">
                <FiPlusCircle size={20} />
              </div>
              <div>
                <p className="font-semibold text-surface-800 text-sm">Post a New Job</p>
                <p className="text-xs text-surface-500">Find the right workers</p>
              </div>
            </Link>
            <Link
              to="/contractor/jobs"
              className="card p-4 hover:shadow-md transition-shadow group flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-surface-800 text-sm">Manage My Jobs</p>
                <p className="text-xs text-surface-500">View, edit, or close postings</p>
              </div>
              <FiArrowRight size={16} className="text-surface-400 group-hover:text-primary-500 transition-colors" />
            </Link>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}