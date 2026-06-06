export default function Input({
  label,
  error,
  icon: Icon,
  className = "",
  containerClassName = "",
  type = "text",
  required = false,
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-medium text-surface-700">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
            <Icon size={16} />
          </div>
        )}
        <input
          type={type}
          className={`input-field ${Icon ? "pl-9" : ""} ${
            error ? "border-red-400 focus:ring-red-400" : ""
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
