import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import JobCard from "../../components/jobs/JobCard";
import JobFilters from "../../components/jobs/JobFilters";
import Pagination from "../../components/common/Pagination";
import { InlineSpinner } from "../../components/common/Spinner";
import { jobService } from "../../services/jobService";
import { getErrorMessage } from "../../utils/helpers";
 
const PAGE_SIZE = 8;
 
export default function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState(null);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
 
  const fetchJobs = async (currentFilters = {}, currentPage = 1) => {
    setLoading(true);
    try {
      const params = { ...currentFilters, page: currentPage, limit: PAGE_SIZE };
      const res = await jobService.getAllJobs(params);
      setJobs(res.data?.jobs || res.jobs || res.data || []);
      const total = res.data?.totalPages || res.totalPages || 1;
      setTotalPages(total);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
 
  const fetchApplied = async () => {
    try {
      const res = await jobService.getAppliedJobs();
      const ids = new Set(
        (res.data?.applications || res.applications || res.data || []).map(
          (a) => a.job?._id || a.job || a._id
        )
      );
      setAppliedJobIds(ids);
    } catch {
      // Non-critical
    }
  };
 
  useEffect(() => {
    fetchJobs({}, 1);
    fetchApplied();
  }, []);
 
  const handleFilter = (f) => {
    setFilters(f);
    setPage(1);
    fetchJobs(f, 1);
  };
 
  const handlePageChange = (p) => {
    setPage(p);
    fetchJobs(filters, p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
 
  const handleApply = async (jobId) => {
    setApplyingId(jobId);
    try {
      await jobService.applyForJob(jobId);
      toast.success("Application submitted!");
      setAppliedJobIds((prev) => new Set([...prev, jobId]));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setApplyingId(null);
    }
  };
 
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold font-display text-surface-900">Browse Jobs</h1>
        <p className="text-surface-500 text-sm mt-0.5">Find the right opportunity for you</p>
      </div>
 
      <JobFilters onFilter={handleFilter} />
 
      {loading ? (
        <InlineSpinner />
      ) : jobs.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-semibold text-surface-700">No jobs found</p>
          <p className="text-sm text-surface-400 mt-1">Try adjusting your search filters</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-surface-400 mb-3">{jobs.length} result{jobs.length !== 1 ? "s" : ""} shown</p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                role="LABOUR"
                applied={appliedJobIds.has(job._id)}
                onApply={applyingId ? undefined : handleApply}
              />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
      )}
    </DashboardLayout>
  );
}