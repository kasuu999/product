import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiBriefcase, FiCheckCircle, FiClock, FiXCircle, FiArrowRight } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import { useAuth } from "../../context/AuthContext";
import { profileService } from "../../services/profileService";
import { jobService } from "../../services/jobService";
import { getErrorMessage, timeAgo, getStatusColor } from "../../utils/helpers";
 
export default function LabourDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(true);
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await profileService.getLabourDashboard();
        const dashboard = res.dashboard || res;
        setData({
          totalApplications: dashboard.totalApplications ?? 0,
          accepted: dashboard.acceptedJobs ?? dashboard.accepted ?? 0,
          pending: dashboard.pendingApplications ?? dashboard.pending ?? 0,
        });
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    const fetchRecs = async () => {
      try {
        const res = await jobService.getRecommendedJobs();
        setRecommendedJobs(res.recommendations || []);
      } catch (err) {
        console.error("AI Recommendation Error:", err);
      } finally {
        setRecLoading(false);
      }
    };
    fetch();
    fetchRecs();
  }, []);
 
  const stats = [
    {
      label: "Jobs Applied",
      value: data?.totalApplications ?? 0,
      icon: FiBriefcase,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Accepted",
      value: data?.accepted ?? 0,
      icon: FiCheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending",
      value: data?.pending ?? 0,
      icon: FiClock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Rejected",
      value: data?.rejected ?? 0,
      icon: FiXCircle,
      color: "bg-red-50 text-red-600",
    },
  ];
 
  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold font-display text-surface-900">
          Good to see you, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-surface-500 text-sm mt-0.5">Here's your job activity overview</p>
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => (
              <div key={s.label} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-surface-500 font-medium">{s.label}</span>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color}`}>
                    <s.icon size={15} />
                  </div>
                </div>
                <p className="text-2xl font-bold font-display text-surface-900">{s.value}</p>
              </div>
            ))}
          </div>
 
          {/* Recent Applications */}
          <div className="card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100">
              <h2 className="font-semibold text-surface-900">Recent Applications</h2>
              <Link
                to="/labour/applied"
                className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1 font-medium"
              >
                View all <FiArrowRight size={12} />
              </Link>
            </div>
            <div className="divide-y divide-surface-50">
              {data?.recentApplications?.length === 0 || !data?.recentApplications ? (
                <div className="py-10 text-center">
                  <p className="text-surface-400 text-sm">No applications yet</p>
                  <Link
                    to="/labour/jobs"
                    className="mt-2 inline-block text-sm text-primary-600 font-medium hover:text-primary-700"
                  >
                    Browse available jobs →
                  </Link>
                </div>
              ) : (
                data.recentApplications.slice(0, 5).map((app) => (
                  <div key={app._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">
                        {app.job?.title || "Job"}
                      </p>
                      <p className="text-xs text-surface-400 mt-0.5">
                        {app.job?.location} • Applied {timeAgo(app.createdAt)}
                      </p>
                    </div>
                    <span className={`badge ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Recommended Jobs Section */}
          <div className="card mt-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100 bg-primary-50/30">
              <div>
                <h2 className="font-semibold text-surface-900 flex items-center gap-2">
                  <span>✨</span> Recommended for You
                </h2>
                <p className="text-xs text-surface-500 mt-0.5">Jobs matched to your skills using AI</p>
              </div>
            </div>
            <div className="divide-y divide-surface-50">
              {recLoading ? (
                <div className="py-8"><InlineSpinner /></div>
              ) : recommendedJobs.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-surface-400 text-sm">Update your skills to get AI recommendations</p>
                  <Link to="/profile" className="mt-2 text-sm text-primary-600 font-medium hover:text-primary-700">Go to Profile →</Link>
                </div>
              ) : (
                recommendedJobs.map((rec) => (
                  <div key={rec.job._id} className="px-5 py-4 flex items-center justify-between gap-3 hover:bg-surface-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-surface-900 truncate">
                        {rec.job.title}
                      </p>
                      <p className="text-xs text-surface-500 mt-0.5">
                        {rec.job.contractor?.fullName || rec.job.contractor?.name || "Contractor"} • {rec.job.location}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="badge bg-purple-100 text-purple-700 font-bold border border-purple-200 shadow-sm">
                        {rec.matchScore}% Match
                      </span>
                      <Link to="/labour/jobs" className="text-[10px] font-medium text-primary-600 hover:text-primary-700">View Job</Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
 
          {/* Quick Links */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/labour/jobs"
              className="card p-4 hover:shadow-md transition-shadow group flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-surface-800 text-sm">Browse Jobs</p>
                <p className="text-xs text-surface-500">Find new opportunities</p>
              </div>
              <FiArrowRight size={16} className="text-surface-400 group-hover:text-primary-500 transition-colors" />
            </Link>
            <Link
              to="/profile"
              className="card p-4 hover:shadow-md transition-shadow group flex items-center justify-between"
            >
              <div>
                <p className="font-semibold text-surface-800 text-sm">Update Profile</p>
                <p className="text-xs text-surface-500">Improve your visibility</p>
              </div>
              <FiArrowRight size={16} className="text-surface-400 group-hover:text-primary-500 transition-colors" />
            </Link>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}