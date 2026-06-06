import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/common/Spinner";
 
export default function ProtectedRoute({ children, roles = [] }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();
 
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
        <Spinner size="lg" />
      </div>
    );
  }
 
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
 
  if (roles.length > 0 && !roles.includes(user?.role)) {
    // Redirect to their own dashboard
    const dashboardMap = {
      LABOUR: "/labour/dashboard",
      CONTRACTOR: "/contractor/dashboard",
      ADMIN: "/admin/dashboard",
    };
    return <Navigate to={dashboardMap[user?.role] || "/login"} replace />;
  }
 
  return children;
}
 