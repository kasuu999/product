import api from "../api/axios";

export const applicationService = {
  // Contractor - accept or reject
  acceptApplication: async (applicationId) => {
    const res = await api.put(`/contractor/application/${applicationId}`, {
      status: "ACCEPTED",
    });
    return res.data;
  },

  rejectApplication: async (applicationId) => {
    const res = await api.put(`/contractor/application/${applicationId}`, {
      status: "REJECTED",
    });
    return res.data;
  },

  // Labour - my applications
  getMyApplications: async () => {
    const res = await api.get("/labour/applications");
    return res.data;
  },

  // Contractor - applicants for a job
  getApplicationsByJob: async (jobId) => {
    const res = await api.get(`/contractor/job/${jobId}/applicants`);
    return res.data;
  },
};