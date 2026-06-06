import { FiLoader } from "react-icons/fi";
 
const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  danger: "btn-danger",
  success: "btn-success",
  ghost: "text-surface-600 hover:bg-surface-100 px-4 py-2 rounded-lg font-medium transition-all duration-200 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
  link: "text-primary-600 hover:text-primary-700 font-medium transition-colors inline-flex items-center gap-1",
};
 
const sizes = {
  sm: "!px-3 !py-1.5 !text-xs",
  md: "",
  lg: "!px-5 !py-3 !text-base",
};
 
export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  onClick,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${variants[variant]} ${sizes[size]} ${className} text-sm`}
      {...props}
    >
      {loading && <FiLoader className="animate-spin" size={14} />}
      {children}
    </button>
  );
}
 