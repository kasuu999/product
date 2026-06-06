import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  FiHome, FiBriefcase, FiFileText, FiUsers, FiPlusCircle,
  FiList, FiUser, FiShield, FiX
} from "react-icons/fi";
 
const labourLinks = [
  { to: "/labour/dashboard", icon: FiHome, label: "Dashboard" },
  { to: "/labour/jobs", icon: FiBriefcase, label: "Browse Jobs" },
  { to: "/labour/applied", icon: FiFileText, label: "My Applications" },
  { to: "/profile", icon: FiUser, label: "Profile" },
];
 
const contractorLinks = [
  { to: "/contractor/dashboard", icon: FiHome, label: "Dashboard" },
  { to: "/contractor/jobs", icon: FiList, label: "My Jobs" },
  { to: "/contractor/jobs/create", icon: FiPlusCircle, label: "Post a Job" },
  { to: "/profile", icon: FiUser, label: "Profile" },
];
 
const adminLinks = [
  { to: "/admin/dashboard", icon: FiHome, label: "Dashboard" },
  { to: "/admin/users", icon: FiUsers, label: "Manage Users" },
  { to: "/admin/jobs", icon: FiBriefcase, label: "Manage Jobs" },
  { to: "/profile", icon: FiUser, label: "Profile" },
];
 
const roleLinks = {
  LABOUR: labourLinks,
  CONTRACTOR: contractorLinks,
  ADMIN: adminLinks,
};
 
const roleTitles = {
  LABOUR: "Worker Panel",
  CONTRACTOR: "Employer Panel",
  ADMIN: "Admin Panel",
};
 
export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const links = roleLinks[user?.role] || [];
  const title = roleTitles[user?.role] || "Panel";
 
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-surface-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
 
      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50 w-60 bg-white border-r border-surface-200 flex flex-col
          transform transition-transform duration-250 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto lg:flex
        `}
      >
        {/* Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-surface-100">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold font-display">LH</span>
            </div>
            <span className="font-display font-semibold text-sm text-surface-900">
              LabourHire
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-500 lg:hidden"
          >
            <FiX size={16} />
          </button>
        </div>
 
        {/* Role Badge */}
        <div className="px-4 py-3 border-b border-surface-100">
          <div className="flex items-center gap-2">
            <FiShield size={12} className="text-primary-500" />
            <span className="text-[11px] font-semibold text-primary-600 uppercase tracking-wider">
              {title}
            </span>
          </div>
        </div>
 
        {/* Nav Links */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
 
        {/* Footer */}
        <div className="px-4 py-3 border-t border-surface-100">
          <p className="text-[10px] text-surface-400">© 2024 LabourHire</p>
        </div>
      </aside>
    </>
  );
}
 