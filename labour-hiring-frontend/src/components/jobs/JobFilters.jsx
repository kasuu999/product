import { useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
 
export default function JobFilters({ onFilter }) {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [jobType, setJobType] = useState("");
 
  const categories = [
    "Construction", "Electrical", "Plumbing", "Carpentry",
    "Painting", "Welding", "Masonry", "Landscaping", "Other"
  ];
 
  const jobTypes = ["Full-time", "Part-time", "Contract", "Daily"];
 
  const handleApply = () => {
    onFilter({ search, location, category, jobType });
  };
 
  const handleClear = () => {
    setSearch(""); setLocation(""); setCategory(""); setJobType("");
    onFilter({});
  };
 
  const hasFilters = search || location || category || jobType;
 
  return (
    <div className="card p-4 mb-4">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
            className="input-field pl-9"
          />
        </div>
 
        {/* Location */}
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="input-field sm:w-40"
        />
 
        {/* Category */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-40"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
 
        {/* Job Type */}
        <select
          value={jobType}
          onChange={(e) => setJobType(e.target.value)}
          className="input-field sm:w-36"
        >
          <option value="">All Types</option>
          {jobTypes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
 
        <div className="flex gap-2">
          <button onClick={handleApply} className="btn-primary">
            <FiSearch size={14} /> Search
          </button>
          {hasFilters && (
            <button onClick={handleClear} className="btn-secondary">
              <FiX size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
