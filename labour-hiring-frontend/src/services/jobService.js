import api from "../api/axios";

export const jobService = {
  // Labour - all available jobs
  getAllJobs: async (params = {}) => {
    const res = await api.get("/labour/jobs", { params });
    return res.data;
  },

  // Labour - recommended jobs (AI Phase 2)
  getRecommendedJobs: async () => {
    const res = await api.get("/labour/recommended-jobs");
    return res.data;
  },

  // Labour - apply for job
  applyForJob: async (jobId) => {
    const res = await api.post(`/labour/job/${jobId}/apply`);
    return res.data;
  },

  // Labour - my applications
  getAppliedJobs: async () => {
    const res = await api.get("/labour/applications");
    return res.data;
  },

  // Labour - accepted jobs
  getAcceptedJobs: async () => {
    const res = await api.get("/labour/accepted-jobs");
    return res.data;
  },

  // Contractor - create job
  createJob: async (data) => {
    const res = await api.post("/contractor/job/create", data);
    return res.data;
  },

  // Contractor - generate AI description (Phase 3)
  generateDescription: async (data) => {
    const res = await api.post("/contractor/generate-description", data);
    return res.data;
  },

  // Contractor - get my jobs
  getContractorJobs: async () => {
    const res = await api.get("/contractor/jobs");
    return res.data;
  },

  // Contractor - get job applicants
  getJobApplicants: async (jobId) => {
    const res = await api.get(`/contractor/job/${jobId}/applicants`);
    return res.data;
  },

  // Contractor - get ranked applicants (Phase 4)
  getRankedApplicants: async (jobId) => {
    const res = await api.get(`/contractor/job/${jobId}/ranked-applicants`);
    return res.data;
  },

  // Job by ID - not in backend yet, using contractor jobs as fallback
  getJobById: async (id) => {
    const res = await api.get(`/contractor/jobs`);
    const jobs = res.data?.jobs || res.data || [];
    const job = jobs.find((j) => j._id === id);
    return { data: job };
  },

  // Update job - not in backend yet
  updateJob: async (id, data) => {
    const res = await api.put(`/contractor/job/${id}`, data);
    return res.data;
  },

  // Delete job
  deleteJob: async (id) => {
    const res = await api.delete(`/admin/job/${id}`);
    return res.data;
  },
};