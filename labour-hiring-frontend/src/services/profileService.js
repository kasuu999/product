import api from "../api/axios";

export const profileService = {
  // Auth route pe hai profile image
  uploadProfileImage: async (formData) => {
    const res = await api.post("/auth/profile-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  // Labour dashboard
  getLabourDashboard: async () => {
    const res = await api.get("/labour/dashboard");
    return res.data;
  },

  // Contractor dashboard
  getContractorDashboard: async () => {
    const res = await api.get("/contractor/dashboard");
    return res.data;
  },

  // Profile - backend me nahi hai abhi, auth user data use karenge
  getProfile: async () => {
    // Backend me /users/profile route nahi hai
    // localStorage se user data return karte hain
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return { data: user };
  },

  updateProfile: async (data) => {
    // Backend me update profile route nahi hai abhi
    // Local update karte hain
    const current = JSON.parse(localStorage.getItem("user") || "{}");
    const updated = { ...current, ...data };
    localStorage.setItem("user", JSON.stringify(updated));
    return { data: updated };
  },
};