import api from "../api/axios";
 
export const authService = {
  register: async (data) => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },
 
  login: async (data) => {
    const res = await api.post("/auth/login", data);
    return res.data;
  },
 
  logout: async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    const res = await api.post("/auth/logout", { refreshToken });
    return res.data;
  },
 
  forgotPassword: async (email) => {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },
 
  resetPassword: async (token, password) => {
    const res = await api.post(`/auth/reset-password/${token}`, { password });
    return res.data;
  },
 
verifyOTP: async (email, otp) => {
  const res = await api.post("/otp/verify-otp", { email, otp });
  return res.data;
},

resendOTP: async (email) => {
  const res = await api.post("/otp/send-otp", { email });
  return res.data;
},
  refreshToken: async (refreshToken) => {
    const res = await api.post("/auth/refresh-token", { refreshToken });
    return res.data;
  },
};
 