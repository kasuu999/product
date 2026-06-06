import { useEffect, useState, useRef } from "react";
import {
  FiCamera, FiUser, FiMail, FiPhone,
  FiMapPin, FiEdit2, FiSave, FiX
} from "react-icons/fi";
import toast from "react-hot-toast";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { InlineSpinner } from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import {
  getErrorMessage, getInitials,
  getRoleLabel, formatDate
} from "../../utils/helpers";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    bio: "",
    skills: "",
    experience: "",
  });
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem("user") || "{}");
      setProfile(userData);
      setForm({
        name: userData.fullName || userData.name || "",
        phone: userData.phone || "",
        location: userData.location || "",
        bio: userData.bio || "",
        skills: userData.skills || "",
        experience: userData.experience || "",
      });
    } catch (err) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaveLoading(true);
    try {
      const current = JSON.parse(localStorage.getItem("user") || "{}");
      const updated = { ...current, ...form, fullName: form.name };
      localStorage.setItem("user", JSON.stringify(updated));
      setProfile(updated);
      updateUser({ fullName: form.name, name: form.name });
      toast.success("Profile updated successfully");
      setEditing(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setErrors({});
    setForm({
      name: profile?.fullName || profile?.name || "",
      phone: profile?.phone || "",
      location: profile?.location || "",
      bio: profile?.bio || "",
      skills: profile?.skills || "",
      experience: profile?.experience || "",
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    const formData = new FormData();
    formData.append("image", file);
    setUploadLoading(true);
    try {
      const res = await api.post("/auth/profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const imageUrl = res.data?.user?.profileImage || res.data?.profileImage;
      if (imageUrl) {
        const current = JSON.parse(localStorage.getItem("user") || "{}");
        const updated = { ...current, profileImage: imageUrl };
        localStorage.setItem("user", JSON.stringify(updated));
        setProfile(updated);
        updateUser({ profileImage: imageUrl });
        toast.success("Profile photo updated");
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploadLoading(false);
      e.target.value = "";
    }
  };

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  if (loading) {
    return (
      <DashboardLayout>
        <InlineSpinner />
      </DashboardLayout>
    );
  }

  const displayName = profile?.fullName || profile?.name || "";

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-5">
          <h1 className="text-xl font-bold font-display text-surface-900">
            My Profile
          </h1>
          <p className="text-surface-500 text-sm mt-0.5">
            Manage your personal information
          </p>
        </div>

        {/* Avatar Card */}
        <div className="card p-6 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative shrink-0 self-start">
              <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-surface-100">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-bold font-display text-2xl">
                      {getInitials(displayName)}
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadLoading}
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center shadow-md transition-colors disabled:opacity-60"
              >
                {uploadLoading ? (
                  <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FiCamera size={12} />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold font-display text-surface-900">
                {displayName}
              </h2>
              <p className="text-surface-500 text-sm">{profile?.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <span
                  className={`badge ${
                    user?.role === "LABOUR"
                      ? "bg-purple-100 text-purple-700"
                      : user?.role === "CONTRACTOR"
                      ? "bg-orange-100 text-orange-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {getRoleLabel(user?.role)}
                </span>
                {profile?.isVerified && (
                  <span className="badge bg-emerald-100 text-emerald-700">
                    ✓ Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-surface-400 mt-1.5">
                Member since {formatDate(profile?.createdAt)}
              </p>
            </div>

            <div className="shrink-0">
              {!editing ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  <FiEdit2 size={13} /> Edit Profile
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEdit}
                >
                  <FiX size={13} /> Cancel
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="card p-6">
          <h3 className="font-semibold text-surface-800 mb-4 text-sm">
            {editing ? "Edit Information" : "Personal Information"}
          </h3>

          {editing ? (
            <div className="space-y-4">
              <Input
                label="Full Name"
                value={form.name}
                onChange={set("name")}
                error={errors.name}
                icon={FiUser}
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={set("phone")}
                icon={FiPhone}
              />
              <Input
                label="Location"
                placeholder="City, State"
                value={form.location}
                onChange={set("location")}
                icon={FiMapPin}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-700">
                  Bio
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us about yourself..."
                  value={form.bio}
                  onChange={set("bio")}
                  className="input-field resize-none"
                />
              </div>
              {user?.role === "LABOUR" && (
                <>
                  <Input
                    label="Skills"
                    placeholder="e.g. Welding, Electrical, Plumbing"
                    value={form.skills}
                    onChange={set("skills")}
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-surface-700">
                      Experience
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe your work experience..."
                      value={form.experience}
                      onChange={set("experience")}
                      className="input-field resize-none"
                    />
                  </div>
                </>
              )}
              <div className="flex justify-end gap-3 pt-2 border-t border-surface-100">
                <Button variant="secondary" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button loading={saveLoading} onClick={handleSave}>
                  <FiSave size={14} /> Save Changes
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {[
                { icon: FiUser, label: "Full Name", value: displayName },
                { icon: FiMail, label: "Email", value: profile?.email },
                { icon: FiPhone, label: "Phone", value: profile?.phone },
                { icon: FiMapPin, label: "Location", value: profile?.location },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-100 flex items-center justify-center text-surface-500 shrink-0">
                    <Icon size={14} />
                  </div>
                  <div>
                    <p className="text-xs text-surface-400 font-medium">
                      {label}
                    </p>
                    <p className="text-sm text-surface-800 mt-0.5">
                      {value || "—"}
                    </p>
                  </div>
                </div>
              ))}

              {profile?.bio && (
                <div className="pt-3 border-t border-surface-100">
                  <p className="text-xs text-surface-400 font-medium mb-1.5">
                    Bio
                  </p>
                  <p className="text-sm text-surface-700 leading-relaxed">
                    {profile.bio}
                  </p>
                </div>
              )}

              {!profile?.phone && !profile?.location && !profile?.bio && (
                <div className="py-4 text-center border border-dashed border-surface-200 rounded-xl">
                  <p className="text-sm text-surface-400">
                    Complete your profile to stand out
                  </p>
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-1.5 text-sm text-primary-600 font-medium hover:text-primary-700"
                  >
                    Add details →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}