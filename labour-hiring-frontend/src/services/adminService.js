import api from "../api/axios";

export const adminService = {
  // Admin role backend me lowercase "admin" hai
  getAllUsers: async (params = {}) => {
    const res = await api.get("/admin/users", { params });
    return res.data;
  },

  getAllJobsAdmin: async (params = {}) => {
    const res = await api.get("/admin/jobs", { params });
    return res.data;
  },

  adminDeleteJob: async (id) => {
    const res = await api.delete(`/admin/job/${id}`);
    return res.data;
  },

  // Dashboard stats - backend me nahi hai, available data se banate hain
  getDashboardStats: async () => {
    const [usersRes, jobsRes] = await Promise.all([
      api.get("/admin/users"),
      api.get("/admin/jobs"),
    ]);
    const users = usersRes.data?.users || usersRes.data || [];
    const jobs = jobsRes.data?.jobs || jobsRes.data || [];
    return {
      data: {
        totalUsers: users.length,
        totalJobs: jobs.length,
        activeJobs: jobs.filter((j) => j.status === "OPEN").length,
        totalApplications: 0,
        recentUsers: users.slice(0, 5),
        recentJobs: jobs.slice(0, 5),
      },
    };
  },

  deleteUser: async (id) => {
    const res = await api.delete(`/admin/users/${id}`);
    return res.data;
  },

  updateUserRole: async (id, role) => {
    const res = await api.patch(`/admin/users/${id}/role`, { role });
    return res.data;
  },
};