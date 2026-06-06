import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
 
// Auth pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import VerifyOTP from "../pages/auth/VerifyOTP";
 
// Labour pages
import LabourDashboard from "../pages/labour/LabourDashboard";
import JobsList from "../pages/labour/JobsList";
import AppliedJobs from "../pages/labour/AppliedJobs";
 
// Contractor pages
import ContractorDashboard from "../pages/contractor/ContractorDashboard";
import ManageJobs from "../pages/contractor/ManageJobs";
import CreateJob from "../pages/contractor/CreateJob";
import EditJob from "../pages/contractor/EditJob";
import Applicants from "../pages/contractor/Applicants";
 
// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageUsers from "../pages/admin/ManageUsers";
import AdminJobs from "../pages/admin/AdminJobs";
 
// Profile
import Profile from "../pages/profile/Profile";
 
// Common
import NotFound from "../pages/NotFound";
import ProtectedRoute from "./ProtectedRoute";
 
function RoleRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "LABOUR") return <Navigate to="/labour/dashboard" replace />;
  if (user?.role === "CONTRACTOR") return <Navigate to="/contractor/dashboard" replace />;
  if (user?.role === "ADMIN") return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/login" replace />;
}
 
export default function AppRoutes() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RoleRedirect />} />
 
      {/* Auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
 
      {/* Labour routes */}
      <Route
        path="/labour/dashboard"
        element={
          <ProtectedRoute roles={["LABOUR"]}>
            <LabourDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/labour/jobs"
        element={
          <ProtectedRoute roles={["LABOUR"]}>
            <JobsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/labour/applied"
        element={
          <ProtectedRoute roles={["LABOUR"]}>
            <AppliedJobs />
          </ProtectedRoute>
        }
      />
 
      {/* Contractor routes */}
      <Route
        path="/contractor/dashboard"
        element={
          <ProtectedRoute roles={["CONTRACTOR"]}>
            <ContractorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contractor/jobs"
        element={
          <ProtectedRoute roles={["CONTRACTOR"]}>
            <ManageJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contractor/jobs/create"
        element={
          <ProtectedRoute roles={["CONTRACTOR"]}>
            <CreateJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contractor/jobs/edit/:id"
        element={
          <ProtectedRoute roles={["CONTRACTOR"]}>
            <EditJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contractor/jobs/:id/applicants"
        element={
          <ProtectedRoute roles={["CONTRACTOR"]}>
            <Applicants />
          </ProtectedRoute>
        }
      />
 
      {/* Admin routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <ManageUsers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/jobs"
        element={
          <ProtectedRoute roles={["ADMIN"]}>
            <AdminJobs />
          </ProtectedRoute>
        }
      />
 
      {/* Profile (all authenticated) */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
 
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}