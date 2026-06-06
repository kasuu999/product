const sizes = {
  sm: "w-4 h-4 border-2",
  md: "w-7 h-7 border-2",
  lg: "w-10 h-10 border-[3px]",
  xl: "w-14 h-14 border-4",
};
 
export default function Spinner({ size = "md", className = "" }) {
  return (
    <div
      className={`${sizes[size]} rounded-full border-surface-200 border-t-primary-600 animate-spin ${className}`}
    />
  );
}
 
export function FullPageSpinner() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-surface-50">
      <Spinner size="lg" />
      <p className="text-sm text-surface-500 font-medium">Loading...</p>
    </div>
  );
}
 
export function InlineSpinner({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8">
      <Spinner size="md" />
      <span className="text-sm text-surface-500">{text}</span>
    </div>
  );
}