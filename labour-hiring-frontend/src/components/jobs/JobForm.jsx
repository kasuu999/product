import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Button from "../common/Button";
import Input from "../common/Input";
import { jobService } from "../../services/jobService";
 
const categories = [
  "Construction", "Electrical", "Plumbing", "Carpentry",
  "Painting", "Welding", "Masonry", "Landscaping", "Other"
];
const jobTypes = ["Full-time", "Part-time", "Contract", "Daily"];
const salaryTypes = ["per day", "per week", "per month", "fixed"];
 
export default function JobForm({ initialData = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    category: "",
    jobType: "",
    salary: "",
    salaryType: "per day",
    requirements: "",
    vacancies: 1,
    status: "open",
    ...initialData,
  });
  const [errors, setErrors] = useState({});
  const [generatingDesc, setGeneratingDesc] = useState(false);
 
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setForm((f) => ({ ...f, ...initialData }));
    }
  }, [initialData?.title]);
 
  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.location.trim()) e.location = "Location is required";
    if (!form.category) e.category = "Category is required";
    if (!form.jobType) e.jobType = "Job type is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
 
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(form);
  };
 
  const handleGenerateDescription = async () => {
    if (!form.title && !form.category) {
      toast.error("Please enter a Title or Category first to generate description.");
      return;
    }
    try {
      setGeneratingDesc(true);
      const res = await jobService.generateDescription({
        title: form.title,
        category: form.category,
        location: form.location,
        salary: form.salary,
        salaryType: form.salaryType,
        jobType: form.jobType,
        requirements: form.requirements
      });
      if (res.description) {
        setForm((prev) => ({ ...prev, description: res.description }));
        toast.success("Description generated!");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to generate description");
    } finally {
      setGeneratingDesc(false);
    }
  };
 
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
 
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Job Title"
        placeholder="e.g. Experienced Electrician Needed"
        value={form.title}
        onChange={set("title")}
        error={errors.title}
        required
      />
 
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-surface-700">
            Description <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={handleGenerateDescription}
            disabled={generatingDesc}
            className="text-xs flex items-center gap-1 font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50"
          >
            {generatingDesc ? "Generating..." : "✨ Generate Description with AI"}
          </button>
        </div>
        <textarea
          rows={4}
          placeholder="Describe the job requirements, duties, etc."
          value={form.description}
          onChange={set("description")}
          className={`input-field resize-none ${errors.description ? "border-red-400 focus:ring-red-400" : ""}`}
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
      </div>
 
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Location"
          placeholder="City, State"
          value={form.location}
          onChange={set("location")}
          error={errors.location}
          required
        />
 
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-surface-700">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={form.category}
            onChange={set("category")}
            className={`input-field ${errors.category ? "border-red-400" : ""}`}
          >
            <option value="">Select category</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <p className="text-xs text-red-500">{errors.category}</p>}
        </div>
 
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-surface-700">
            Job Type <span className="text-red-500">*</span>
          </label>
          <select
            value={form.jobType}
            onChange={set("jobType")}
            className={`input-field ${errors.jobType ? "border-red-400" : ""}`}
          >
            <option value="">Select type</option>
            {jobTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.jobType && <p className="text-xs text-red-500">{errors.jobType}</p>}
        </div>
 
        <Input
          label="Vacancies"
          type="number"
          min={1}
          value={form.vacancies}
          onChange={set("vacancies")}
        />
 
        <Input
          label="Salary"
          type="number"
          placeholder="e.g. 500"
          value={form.salary}
          onChange={set("salary")}
        />
 
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-surface-700">Salary Type</label>
          <select value={form.salaryType} onChange={set("salaryType")} className="input-field">
            {salaryTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>
 
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-surface-700">Requirements</label>
        <textarea
          rows={3}
          placeholder="List skills or experience required..."
          value={form.requirements}
          onChange={set("requirements")}
          className="input-field resize-none"
        />
      </div>
 
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-surface-700">Status</label>
        <select value={form.status} onChange={set("status")} className="input-field w-40">
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>
 
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initialData?._id ? "Update Job" : "Post Job"}
        </Button>
      </div>
    </form>
  );
}