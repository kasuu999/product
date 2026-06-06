import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import JobForm from "../../components/jobs/JobForm";
import { InlineSpinner } from "../../components/common/Spinner";
import { jobService } from "../../services/jobService";
import { getErrorMessage } from "../../utils/helpers";
 
export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
 
  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await jobService.getJobById(id);
        setJob(res.data?.job || res.job || res.data || res);
      } catch (err) {
        toast.error(getErrorMessage(err));
        navigate("/contractor/jobs");
      } finally {
        setFetchLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);
 
  const handleSubmit = async (formData) => {
    setSaveLoading(true);
    try {
      await jobService.updateJob(id, formData);
      toast.success("Job updated successfully!");
      navigate("/contractor/jobs");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaveLoading(false);
    }
  };
 
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl font-bold font-display text-surface-900">Edit Job</h1>
          <p className="text-surface-500 text-sm mt-0.5">Update your job posting details</p>
        </div>
        {fetchLoading ? (
          <InlineSpinner />
        ) : (
          <div className="card p-6">
            <JobForm initialData={job} onSubmit={handleSubmit} loading={saveLoading} />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}