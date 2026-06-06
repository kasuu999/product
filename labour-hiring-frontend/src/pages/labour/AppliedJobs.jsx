import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiMapPin, FiClock, FiBriefcase } from "react-icons/fi";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import { applicationService } from "../../services/applicationService";
import { getErrorMessage, formatDate, getStatusColor } from "../../utils/helpers";
 
export default function AppliedJobs() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await applicationService.getMyApplications();
        setApplications(res.data?.applications || res.applications || res.data || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);
 
  const filtered =
    filter === "all" ? applications : applications.filter((a) => a.status === filter);
 
  const counts = {
    all: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };
 
  const tabs = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "rejected", label: "Rejected" },
  ];
 
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold font-display text-surface-900">My Applications</h1>
        <p className="text-surface-500 text-sm mt-0.5">Track your job applications</p>
      </div>
 
      {/* Tabs */}
      <div className="flex gap-1 mb-4 bg-surface-100 p-1 rounded-xl w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              filter === t.key
                ? "bg-white text-surface-900 shadow-sm"
                : "text-surface-500 hover:text-surface-700"
            }`}
          >
            {t.label}
            <span className={`ml-1.5 text-xs font-bold ${filter === t.key ? "text-primary-600" : "text-surface-400"}`}>
              {counts[t.key]}
            </span>
          </button>
        ))}
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : filtered.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-semibold text-surface-700">No applications here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div key={app._id} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`badge ${getStatusColor(app.status)}`}>{app.status}</span>
                </div>
                <h3 className="font-semibold text-surface-900 text-sm">
                  {app.job?.title || "Job"}
                </h3>
                <p className="text-xs text-surface-500 mt-0.5">
                  {app.job?.contractor?.name || "Employer"}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-surface-400 mt-2">
                  {app.job?.location && (
                    <span className="flex items-center gap-1">
                      <FiMapPin size={10} /> {app.job.location}
                    </span>
                  )}
                  {app.job?.jobType && (
                    <span className="flex items-center gap-1">
                      <FiBriefcase size={10} /> {app.job.jobType}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <FiClock size={10} /> Applied on {formatDate(app.createdAt)}
                  </span>
                </div>
              </div>
              {app.status === "accepted" && (
                <div className="shrink-0">
                  <div className="bg-emerald-50 text-emerald-700 rounded-xl px-3 py-2 text-center">
                    <p className="text-xs font-semibold">🎉 Congratulations!</p>
                    <p className="text-[10px] mt-0.5 text-emerald-600">You got this job!</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}