import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
 
export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
 
  const pages = [];
  let start = Math.max(1, currentPage - 2);
  let end = Math.min(totalPages, currentPage + 2);
 
  if (end - start < 4) {
    if (start === 1) end = Math.min(totalPages, 5);
    else start = Math.max(1, end - 4);
  }
 
  for (let i = start; i <= end; i++) pages.push(i);
 
  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg hover:bg-surface-100 text-surface-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronLeft size={16} />
      </button>
 
      {start > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className="w-8 h-8 rounded-lg text-sm font-medium text-surface-600 hover:bg-surface-100 transition-colors"
          >
            1
          </button>
          {start > 2 && <span className="text-surface-400 px-1">...</span>}
        </>
      )}
 
      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
            page === currentPage
              ? "bg-primary-600 text-white"
              : "text-surface-600 hover:bg-surface-100"
          }`}
        >
          {page}
        </button>
      ))}
 
      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="text-surface-400 px-1">...</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className="w-8 h-8 rounded-lg text-sm font-medium text-surface-600 hover:bg-surface-100 transition-colors"
          >
            {totalPages}
          </button>
        </>
      )}
 
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg hover:bg-surface-100 text-surface-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <FiChevronRight size={16} />
      </button>
    </div>
  );
}
 