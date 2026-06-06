import { useEffect, useState, useCallback } from "react";
import { FiSearch, FiTrash2, FiShield, FiUser, FiX, FiChevronDown } from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import { adminService } from "../../services/adminService";
import {
  getErrorMessage,
  formatDate,
  getStatusColor,
  getRoleLabel,
  getInitials,
} from "../../utils/helpers";
 
const ROLES = ["LABOUR", "CONTRACTOR", "ADMIN"];
const PAGE_SIZE = 10;
 
export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
 
  // Delete modal state
  const [deleteModal, setDeleteModal] = useState({ open: false, user: null });
  const [deleting, setDeleting] = useState(false);
 
  // Role change modal state
  const [roleModal, setRoleModal] = useState({ open: false, user: null, newRole: "" });
  const [roleChanging, setRoleChanging] = useState(false);
 
  const fetchUsers = useCallback(
    async (currentPage = 1, currentSearch = search, currentRole = roleFilter) => {
      setLoading(true);
      try {
        const params = { page: currentPage, limit: PAGE_SIZE };
        if (currentSearch.trim()) params.search = currentSearch.trim();
        if (currentRole) params.role = currentRole;
        const res = await adminService.getAllUsers(params);
        setUsers(res.data?.users || res.users || res.data || []);
        setTotalPages(res.data?.totalPages || res.totalPages || 1);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [search, roleFilter]
  );
 
  useEffect(() => {
    fetchUsers(1, "", "");
  }, []);
 
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers(1, search, roleFilter);
  };
 
  const handleRoleFilter = (role) => {
    setRoleFilter(role);
    setPage(1);
    fetchUsers(1, search, role);
  };
 
  const handlePageChange = (p) => {
    setPage(p);
    fetchUsers(p, search, roleFilter);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
 
  const handleClearFilters = () => {
    setSearch("");
    setRoleFilter("");
    setPage(1);
    fetchUsers(1, "", "");
  };
 
  // Delete
  const confirmDelete = (user) => setDeleteModal({ open: true, user });
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminService.deleteUser(deleteModal.user._id);
      toast.success(`${deleteModal.user.name} deleted`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteModal.user._id));
      setDeleteModal({ open: false, user: null });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };
 
  // Role change
  const openRoleModal = (user) =>
    setRoleModal({ open: true, user, newRole: user.role });
  const handleRoleChange = async () => {
    if (roleModal.newRole === roleModal.user.role) {
      setRoleModal({ open: false, user: null, newRole: "" });
      return;
    }
    setRoleChanging(true);
    try {
      await adminService.updateUserRole(roleModal.user._id, roleModal.newRole);
      toast.success(`Role updated to ${getRoleLabel(roleModal.newRole)}`);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === roleModal.user._id ? { ...u, role: roleModal.newRole } : u
        )
      );
      setRoleModal({ open: false, user: null, newRole: "" });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRoleChanging(false);
    }
  };
 
  const hasFilters = search || roleFilter;
 
  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold font-display text-surface-900">Manage Users</h1>
          <p className="text-surface-500 text-sm mt-0.5">View and manage all platform users</p>
        </div>
      </div>
 
      {/* Filters */}
      <div className="card p-4 mb-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <FiSearch
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400"
            />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
 
          {/* Role Filter */}
          <div className="flex gap-1.5">
            {["", ...ROLES].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleFilter(r)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                  roleFilter === r
                    ? "bg-primary-600 text-white border-primary-600"
                    : "bg-white text-surface-600 border-surface-200 hover:border-surface-300"
                }`}
              >
                {r === "" ? "All" : getRoleLabel(r)}
              </button>
            ))}
          </div>
 
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              <FiSearch size={13} /> Search
            </Button>
            {hasFilters && (
              <Button type="button" size="sm" variant="secondary" onClick={handleClearFilters}>
                <FiX size={13} /> Clear
              </Button>
            )}
          </div>
        </form>
      </div>
 
      {/* Table / List */}
      {loading ? (
        <InlineSpinner />
      ) : users.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-3xl mb-2">👤</p>
          <p className="font-semibold text-surface-700">No users found</p>
          <p className="text-sm text-surface-400 mt-1">Try adjusting your search</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    User
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Role
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Verified
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Joined
                  </th>
                  <th className="text-right px-4 py-3 font-semibold text-surface-600 text-xs uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt={user.name}
                            className="w-8 h-8 rounded-full object-cover ring-1 ring-surface-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                            {getInitials(user.name)}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-surface-900">{user.name}</p>
                          <p className="text-xs text-surface-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${getStatusColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`badge ${
                          user.isVerified
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {user.isVerified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-surface-500 text-xs">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openRoleModal(user)}
                          title="Change role"
                          className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600 transition-colors"
                        >
                          <FiShield size={15} />
                        </button>
                        <button
                          onClick={() => confirmDelete(user)}
                          title="Delete user"
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
 
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {users.map((user) => (
              <div key={user._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-surface-200"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold flex items-center justify-center">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-surface-900 text-sm">{user.name}</p>
                      <p className="text-xs text-surface-400">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openRoleModal(user)}
                      className="p-1.5 rounded-lg hover:bg-primary-50 text-primary-600 transition-colors"
                    >
                      <FiShield size={15} />
                    </button>
                    <button
                      onClick={() => confirmDelete(user)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className={`badge ${getStatusColor(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                  <span
                    className={`badge ${
                      user.isVerified
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {user.isVerified ? "Verified" : "Pending"}
                  </span>
                  <span className="badge bg-surface-100 text-surface-500">
                    {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
 
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
 
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, user: null })}
        title="Delete User"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
            <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
              <FiUser size={16} />
            </div>
            <div>
              <p className="font-semibold text-surface-800 text-sm">
                {deleteModal.user?.name}
              </p>
              <p className="text-xs text-surface-500">{deleteModal.user?.email}</p>
            </div>
          </div>
          <p className="text-sm text-surface-600">
            This will permanently delete this user and all their data. This action cannot be
            undone.
          </p>
          <div className="flex justify-end gap-3 pt-1">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, user: null })}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete User
            </Button>
          </div>
        </div>
      </Modal>
 
      {/* Role Change Modal */}
      <Modal
        isOpen={roleModal.open}
        onClose={() => setRoleModal({ open: false, user: null, newRole: "" })}
        title="Change User Role"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-surface-600">
            Change role for{" "}
            <span className="font-semibold text-surface-800">{roleModal.user?.name}</span>
          </p>
          <div className="space-y-2">
            {ROLES.map((r) => (
              <label
                key={r}
                className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  roleModal.newRole === r
                    ? "border-primary-500 bg-primary-50"
                    : "border-surface-200 hover:border-surface-300"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={r}
                  checked={roleModal.newRole === r}
                  onChange={() => setRoleModal((prev) => ({ ...prev, newRole: r }))}
                  className="accent-primary-600"
                />
                <div>
                  <p className="font-medium text-surface-800 text-sm">{getRoleLabel(r)}</p>
                  <p className="text-xs text-surface-400">
                    {r === "LABOUR" && "Can browse and apply for jobs"}
                    {r === "CONTRACTOR" && "Can post and manage jobs"}
                    {r === "ADMIN" && "Full platform access"}
                  </p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <Button
              variant="secondary"
              onClick={() => setRoleModal({ open: false, user: null, newRole: "" })}
            >
              Cancel
            </Button>
            <Button loading={roleChanging} onClick={handleRoleChange}>
              Update Role
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}