import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiBell, FiUser, FiLogOut, FiSettings, FiMenu, FiX, FiCheck
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { getInitials, timeAgo, getRoleLabel } from "../../utils/helpers";
 
export default function Navbar({ onMenuToggle, sidebarOpen }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead, markRead } = useSocket();
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);
  const navigate = useNavigate();
 
  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
 
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };
 
  return (
    <header className="h-14 bg-white border-b border-surface-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      {/* Left: menu toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-lg hover:bg-surface-100 text-surface-600 lg:hidden"
        >
          {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold font-display">LH</span>
          </div>
          <span className="font-display font-semibold text-surface-900 hidden sm:block text-sm">
            LabourHire
          </span>
        </Link>
      </div>
 
      {/* Right: notifications + user */}
      <div className="flex items-center gap-2">
        {/* Notification Bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotif((v) => !v); setShowUser(false); }}
            className="relative p-2 rounded-lg hover:bg-surface-100 text-surface-600 transition-colors"
          >
            <FiBell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
 
          {showNotif && (
            <div className="absolute right-0 mt-1 w-80 bg-white rounded-xl shadow-xl border border-surface-200 overflow-hidden animate-slide-up z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-surface-100">
                <span className="font-semibold text-sm text-surface-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                  >
                    <FiCheck size={12} /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-sm text-surface-400">
                    No notifications yet
                  </div>
                ) : (
                  notifications.slice(0, 15).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markRead(n.id)}
                      className={`px-4 py-3 border-b border-surface-50 cursor-pointer hover:bg-surface-50 transition-colors ${
                        !n.read ? "bg-primary-50/50" : ""
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-base mt-0.5">
                          {n.type === "accepted" ? "✅" : n.type === "rejected" ? "❌" : "🔔"}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-surface-800 leading-snug">{n.message}</p>
                          <p className="text-xs text-surface-400 mt-1">{timeAgo(n.createdAt)}</p>
                        </div>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
 
        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button
            onClick={() => { setShowUser((v) => !v); setShowNotif(false); }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-100 transition-colors"
          >
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="w-7 h-7 rounded-full object-cover ring-2 ring-surface-200"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                {getInitials(user?.name)}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-surface-800 leading-tight">{user?.name}</p>
              <p className="text-[10px] text-surface-400">{getRoleLabel(user?.role)}</p>
            </div>
          </button>
 
          {showUser && (
            <div className="absolute right-0 mt-1 w-52 bg-white rounded-xl shadow-xl border border-surface-200 overflow-hidden animate-slide-up z-50">
              <div className="px-4 py-3 border-b border-surface-100">
                <p className="text-sm font-semibold text-surface-800">{user?.name}</p>
                <p className="text-xs text-surface-400 truncate">{user?.email}</p>
              </div>
              <div className="py-1">
                <Link
                  to="/profile"
                  onClick={() => setShowUser(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-surface-700 hover:bg-surface-50 transition-colors"
                >
                  <FiUser size={14} /> My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FiLogOut size={14} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
 