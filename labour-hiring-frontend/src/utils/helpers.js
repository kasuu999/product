import { format, formatDistanceToNow } from "date-fns";
 
export const formatDate = (date) => {
  if (!date) return "N/A";
  return format(new Date(date), "dd MMM yyyy");
};
 
export const formatDateTime = (date) => {
  if (!date) return "N/A";
  return format(new Date(date), "dd MMM yyyy, hh:mm a");
};
 
export const timeAgo = (date) => {
  if (!date) return "";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};
 
export const getInitials = (name = "") => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};
 
export const getStatusColor = (status) => {
  const map = {
    pending: "bg-yellow-100 text-yellow-700",
    accepted: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    open: "bg-blue-100 text-blue-700",
    closed: "bg-surface-100 text-surface-600",
    active: "bg-emerald-100 text-emerald-700",
    inactive: "bg-surface-100 text-surface-500",
    LABOUR: "bg-purple-100 text-purple-700",
    CONTRACTOR: "bg-orange-100 text-orange-700",
    ADMIN: "bg-red-100 text-red-700",
  };
  return map[status] || "bg-surface-100 text-surface-600";
};
 
export const getRoleLabel = (role) => {
  const map = {
    LABOUR: "Labour",
    CONTRACTOR: "Contractor",
    ADMIN: "Admin",
  };
  return map[role] || role;
};
 
export const truncate = (str, len = 100) => {
  if (!str) return "";
  return str.length > len ? str.substring(0, len) + "..." : str;
};
 
export const getErrorMessage = (error) => {
  if (!error?.response && error?.message === "Network Error") {
    return "Server se connect nahi ho pa raha. Backend chalu hai ya nahi check karein.";
  }

  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong"
  );
};