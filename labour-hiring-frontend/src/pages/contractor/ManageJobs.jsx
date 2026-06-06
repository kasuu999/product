import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiPlusCircle } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import JobCard from "../../components/jobs/JobCard";
import { InlineSpinner } from "../../components/common/Spinner";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import { jobService } from "../../services/jobService";
import { getErrorMessage } from "../../utils/helpers";
 
export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
 
  const fetchJobs = async () => {
    try {
      const res = await jobService.getContractorJobs();
      setJobs(res.data?.jobs || res.jobs || res.data || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
 
  useEffect(() => { fetchJobs(); }, []);
 
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await jobService.deleteJob(deleteModal.id);
      toast.success("Job deleted");
      setJobs((prev) => prev.filter((j) => j._id !== deleteModal.id));
      setDeleteModal({ open: false, id: null });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };
 
  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold font-display text-surface-900">My Jobs</h1>
          <p className="text-surface-500 text-sm mt-0.5">{jobs.length} job posting{jobs.length !== 1 ? "s" : ""}</p>
        </div>
        <Link to="/contractor/jobs/create" className="btn-primary">
          <FiPlusCircle size={15} /> Post Job
        </Link>
      </div>
 
      {loading ? (
        <InlineSpinner />
      ) : jobs.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-semibold text-surface-700 mb-2">No jobs posted yet</p>
          <Link to="/contractor/jobs/create" className="btn-primary inline-flex">
            <FiPlusCircle size={14} /> Post your first job
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={{ ...job, applicants: job.applicantsCount || job.applicants?.length || 0 }}
              role="CONTRACTOR"
              onViewApplicants={(id) => navigate(`/contractor/jobs/${id}/applicants`)}
              onEdit={(id) => navigate(`/contractor/jobs/edit/${id}`)}
              onDelete={(id) => setDeleteModal({ open: true, id })}
            />
          ))}
        </div>
      )}
 
      {/* Delete Confirm Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null })}
        title="Delete Job"
        size="sm"
      >
        <p className="text-sm text-surface-600 mb-5">
          Are you sure you want to delete this job? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModal({ open: false, id: null })}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}