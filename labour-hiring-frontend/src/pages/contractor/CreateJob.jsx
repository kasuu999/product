import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import JobForm from "../../components/jobs/JobForm";
import { jobService } from "../../services/jobService";
import { getErrorMessage } from "../../utils/helpers";
 
export default function CreateJob() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
 
  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await jobService.createJob(formData);
      toast.success("Job posted successfully!");
      navigate("/contractor/jobs");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl font-bold font-display text-surface-900">Post a New Job</h1>
          <p className="text-surface-500 text-sm mt-0.5">Fill in the details to attract the right candidates</p>
        </div>
        <div className="card p-6">
          <JobForm onSubmit={handleSubmit} loading={loading} />
        </div>
      </div>
    </DashboardLayout>
  );
}