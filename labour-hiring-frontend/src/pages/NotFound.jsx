import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
 
export default function NotFound() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
 
  const handleGoHome = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    const map = { LABOUR: "/labour/dashboard", CONTRACTOR: "/contractor/dashboard", ADMIN: "/admin/dashboard" };
    navigate(map[user?.role] || "/login");
  };
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-surface-100 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <p className="text-8xl font-black font-display text-surface-200 leading-none select-none">404</p>
        <h1 className="text-2xl font-bold font-display text-surface-900 mt-2">Page Not Found</h1>
        <p className="text-surface-500 text-sm mt-2 mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button onClick={handleGoHome}>Go to Dashboard</Button>
      </div>
    </div>
  );
}
 