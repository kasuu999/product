import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiTrash2, FiX, FiMapPin, FiClock, FiBriefcase } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import { adminService } from "../../services/adminService";
import { getErrorMessage, formatDate, truncate } from "../../utils/helpers";
 
const PAGE_SIZE = 10;
 
export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
 
  const [deleteModal, setDeleteModal] = useState({ open: false, job: null });
  const [deleting, setDeleting] = useState(false);
 
  const fetchJobs = useCallback(
    async (currentPage = 1, currentSearch = search, currentStatus = statusFilter) => {
      setLoading(true);
      try {
        const params = { page: currentPage, limit: PAGE_SIZE };
        if (currentSearch.trim()) params.search = currentSearch.trim();
        if (currentStatus) params.status = currentStatus;
        const res = await adminService.getAllJobsAdmin(params);
        setJobs(res.data?.jobs || res.jobs || res.data || []);
        setTotalPages(res.data?.totalPages || res.totalPages || 1);
        setTotalJobs(res.data?.total || res.total || 0);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter]
  );
 
  useEffect(() => {
    fetchJobs(1, "", "");
  }, []);
 
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs(1, search, statusFilter);
  };
 
  const handleStatusFilter = (s) => {
    setStatusFilter(s);
    setPage(1);
    fetchJobs(1, search, s);
  };
 
  const handlePageChange = (p) => {
    setPage(p);
    fetchJobs(p, search, statusFilter);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
 
  const handleClear = () => {
    setSearch("");
    setStatusFilter("");
    setPage(1);
    fetchJobs(1, "", "");
  };
 
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminService.adminDeleteJob(deleteModal.job._id);
      toast.success("Job deleted");
      setJobs((prev) => prev.filter((j) => j._id !== deleteModal.job._id));
      setTotalJobs((n) => n - 1);
      setDeleteModal({ open: false, job: null });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };
 
  const hasFilters = search || statusFilter;
 
  const statusOptions = [
    { value: "", label: "All" },
    { value: "open", label: "Open" },
    { value: "closed", label: "Closed" },
  ];
 
  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold font-display text-surface-900">Manage Jobs</h1>
          <p className="text-surface-500 text-sm mt-0.5">
            {totalJobs > 0 ? `${totalJobs} total job posting${totalJobs !== 1 ? "s" : ""}` : "All job postings"}
          </p>
        </div>
      </div>
 
      {/* Filters */}
      <div className="card p-4 mb-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400"
            />
            <input
              type="text"
              placeholder="Search by title, location, or contractor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
 
          <div className="flex gap-1.5">
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleStatusFilter(opt.value)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                  statusFilter === opt.value
                    ? "bg-primary-600 text-white border-primary-600"
                    : "bg-white text-surface-600 border-surface-200 hover:border-surface-300"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
 
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              <FiSearch size={13} /> Search
            </Button>
            {hasFilters && (
              <Button type="button" size="sm" variant="secondary" onClick={handleClear}>
                <FiX size={13} /> Clear
              </Button>
            )}
          </div>
        </form>
      </div>
 
      {/* Jobs List */}
      {loading ? (
        <InlineSpinner />
      ) : jobs.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-3xl mb-2">🔍</p>
          <p className="font-semibold text-surface-700">No jobs found</p>
          <p className="text-sm text-surface-400 mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Job
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Contractor
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Applicants
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Posted
                  </th>
                  <th className="text-right px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-surface-900">{job.title}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs text-surface-400">
                        {job.location && (
                          <span className="flex items-center gap-0.5">
                            <FiMapPin size={10} /> {job.location}
                          </span>
                        )}
                        {job.category && (
                          <span className="flex items-center gap-0.5">
                            <FiBriefcase size={10} /> {job.category}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-surface-600 text-xs">
                      {job.contractor?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          job.status === "open"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-surface-100 text-surface-500"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-surface-600 font-medium">
                      {job.applicantsCount ?? job.applicants?.length ?? 0}
                    </td>
                    <td className="px-4 py-3 text-surface-500 text-xs">
                      {formatDate(job.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDeleteModal({ open: true, job })}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        title="Delete job"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
 
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {jobs.map((job) => (
              <div key={job._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span
                        className={`badge ${
                          job.status === "open"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-surface-100 text-surface-500"
                        }`}
                      >
                        {job.status}
                      </span>
                      {job.category && (
                        <span className="badge bg-blue-50 text-blue-600">{job.category}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-surface-900 text-sm">{job.title}</h3>
                    <p className="text-xs text-surface-500 mt-0.5">
                      By: {job.contractor?.name || "—"}
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs text-surface-400 mt-2">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <FiMapPin size={10} /> {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <FiClock size={10} /> {formatDate(job.createdAt)}
                      </span>
                      <span>
                        {job.applicantsCount ?? job.applicants?.length ?? 0} applicant
                        {(job.applicantsCount ?? job.applicants?.length ?? 0) !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <p className="text-xs text-surface-500 mt-2 leading-relaxed">
                      {truncate(job.description, 80)}
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteModal({ open: true, job })}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors shrink-0"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
 
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
 
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, job: null })}
        title="Delete Job"
        size="sm"
      >
        <div className="space-y-4">
          <div className="p-3 bg-red-50 rounded-lg">
            <p className="font-semibold text-surface-800 text-sm">{deleteModal.job?.title}</p>
            <p className="text-xs text-surface-500 mt-0.5">
              By {deleteModal.job?.contractor?.name || "Unknown"} · {deleteModal.job?.location}
            </p>
          </div>
          <p className="text-sm text-surface-600">
            Permanently delete this job and all its applications? This cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, job: null })}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete Job
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
 