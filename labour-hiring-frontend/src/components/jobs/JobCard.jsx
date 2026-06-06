import { FiMapPin, FiClock, FiDollarSign, FiBriefcase } from "react-icons/fi";
import { formatDate, truncate, getStatusColor } from "../../utils/helpers";
import Button from "../common/Button";
 
export default function JobCard({ job, onApply, onViewApplicants, onEdit, onDelete, role, applied = false }) {
  const statusColors = {
    open: "bg-emerald-100 text-emerald-700",
    closed: "bg-surface-100 text-surface-500",
  };
 
  return (
    <div className="card p-5 hover:shadow-md transition-shadow duration-200 animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`badge ${statusColors[job.status] || "bg-surface-100 text-surface-500"}`}>
              {job.status}
            </span>
            {job.category && (
              <span className="badge bg-blue-50 text-blue-600">{job.category}</span>
            )}
          </div>
          <h3 className="font-semibold text-surface-900 text-base leading-tight">{job.title}</h3>
          {job.contractor?.name && (
            <p className="text-xs text-surface-500 mt-0.5">{job.contractor.name}</p>
          )}
        </div>
        {job.salary && (
          <div className="shrink-0 text-right">
            <div className="flex items-center gap-1 text-emerald-600 font-semibold text-sm">
              <FiDollarSign size={13} />
              {job.salary}
            </div>
            <p className="text-[10px] text-surface-400">{job.salaryType || "per day"}</p>
          </div>
        )}
      </div>
 
      <p className="text-sm text-surface-600 mb-3 leading-relaxed">{truncate(job.description, 120)}</p>
 
      <div className="flex flex-wrap items-center gap-3 text-xs text-surface-500 mb-4">
        {job.location && (
          <span className="flex items-center gap-1">
            <FiMapPin size={11} /> {job.location}
          </span>
        )}
        {job.jobType && (
          <span className="flex items-center gap-1">
            <FiBriefcase size={11} /> {job.jobType}
          </span>
        )}
        <span className="flex items-center gap-1">
          <FiClock size={11} /> {formatDate(job.createdAt)}
        </span>
        {job.applicants !== undefined && (
          <span className="font-medium text-surface-600">
            {job.applicants} applicant{job.applicants !== 1 ? "s" : ""}
          </span>
        )}
      </div>
 
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {role === "LABOUR" && (
          <>
            {applied ? (
              <span className="badge bg-emerald-100 text-emerald-700 px-3 py-1.5">
                ✓ Applied
              </span>
            ) : (
              job.status === "open" && (
                <Button size="sm" onClick={() => onApply?.(job._id)}>
                  Apply Now
                </Button>
              )
            )}
          </>
        )}
 
        {role === "CONTRACTOR" && (
          <>
            <Button size="sm" variant="secondary" onClick={() => onViewApplicants?.(job._id)}>
              View Applicants
            </Button>
            <Button size="sm" variant="ghost" onClick={() => onEdit?.(job._id)}>
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={() => onDelete?.(job._id)}>
              Delete
            </Button>
          </>
        )}
 
        {role === "ADMIN" && (
          <Button size="sm" variant="danger" onClick={() => onDelete?.(job._id)}>
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}
 