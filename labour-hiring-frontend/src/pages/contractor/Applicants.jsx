import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiPhone, FiMail, FiCheck, FiX } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import { applicationService } from "../../services/applicationService";
import { jobService } from "../../services/jobService";
import { getErrorMessage, timeAgo, getInitials, getStatusColor } from "../../utils/helpers";
 
export default function Applicants() {
  const { id: jobId } = useParams();
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const [jobRes, appRes] = await Promise.all([
          jobService.getJobById(jobId),
          jobService.getRankedApplicants(jobId),
        ]);
        setJob(jobRes.data?.job || jobRes.job || jobRes.data || jobRes);
        setApplicants(appRes.data?.applications || appRes.applications || appRes.data || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [jobId]);
 
  const handleAction = async (applicationId, action) => {
    setActionLoading(applicationId + action);
    try {
      if (action === "accept") {
        await applicationService.acceptApplication(applicationId);
        toast.success("Application accepted");
      } else {
        await applicationService.rejectApplication(applicationId);
        toast.success("Application rejected");
      }
      setApplicants((prev) =>
        prev.map((a) =>
          a._id === applicationId ? { ...a, status: action === "accept" ? "accepted" : "rejected" } : a
        )
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  };
 
  const counts = {
    all: applicants.length,
    pending: applicants.filter((a) => a.status === "pending").length,
    accepted: applicants.filter((a) => a.status === "accepted").length,
    rejected: applicants.filter((a) => a.status === "rejected").length,
  };
 
  return (
    <DashboardLayout>
      <div className="mb-5">
        <button
          onClick={() => navigate("/contractor/jobs")}
          className="flex items-center gap-1.5 text-sm text-surface-500 hover:text-surface-700 mb-3"
        >
          <FiArrowLeft size={14} /> Back to Jobs
        </button>
        <h1 className="text-xl font-bold font-display text-surface-900">
          Applicants {job ? `— ${job.title}` : ""}
        </h1>
        <div className="flex gap-4 mt-2 text-sm text-surface-500">
          {Object.entries(counts).map(([k, v]) => (
            <span key={k} className="capitalize">
              <span className="font-semibold text-surface-700">{v}</span> {k}
            </span>
          ))}
        </div>
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : applicants.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-4xl mb-3">👥</p>
          <p className="font-semibold text-surface-700">No applications yet</p>
          <p className="text-sm text-surface-400 mt-1">Share your job listing to attract candidates</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applicants.map((app) => (
            <div key={app._id} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Avatar */}
              <div className="shrink-0">
                {app.labour?.profileImage ? (
                  <img
                    src={app.labour.profileImage}
                    alt={app.labour.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-surface-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 font-bold text-sm flex items-center justify-center">
                    {getInitials(app.labour?.name)}
                  </div>
                )}
              </div>
 
              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h3 className="font-semibold text-surface-900 text-sm">
                    {app.labour?.name || app.labour?.fullName || "Applicant"}
                  </h3>
                  <span className={`badge ${getStatusColor(app.status)}`}>{app.status}</span>
                  {app.matchScore !== undefined && (
                    <span className="badge bg-purple-100 text-purple-700 font-bold border border-purple-200 shadow-sm ml-auto">
                      {app.matchScore}% AI Match
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-surface-500">
                  {app.labour?.email && (
                    <span className="flex items-center gap-1">
                      <FiMail size={10} /> {app.labour.email}
                    </span>
                  )}
                  {app.labour?.phone && (
                    <span className="flex items-center gap-1">
                      <FiPhone size={10} /> {app.labour.phone}
                    </span>
                  )}
                  <span>Applied {timeAgo(app.createdAt)}</span>
                </div>
                {app.coverLetter && (
                  <p className="text-xs text-surface-500 mt-2 leading-relaxed bg-surface-50 rounded-lg px-3 py-2">
                    {app.coverLetter}
                  </p>
                )}
              </div>
 
              {/* Actions */}
              {app.status === "pending" && (
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="success"
                    loading={actionLoading === app._id + "accept"}
                    onClick={() => handleAction(app._id, "accept")}
                  >
                    <FiCheck size={13} /> Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    loading={actionLoading === app._id + "reject"}
                    onClick={() => handleAction(app._id, "reject")}
                  >
                    <FiX size={13} /> Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}