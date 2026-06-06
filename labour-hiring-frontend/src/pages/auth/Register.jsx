import api from "../../api/axios";
import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiBriefcase } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/helpers";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
 
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
 
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "LABOUR",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
 
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "Min 6 characters";
    if (!form.confirmPassword) e.confirmPassword = "Please confirm password";
    else if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
 
 const handleSubmit = async (e) => {
  e.preventDefault();
  if (!validate()) return;
  setLoading(true);
  try {
    const { name, email, password, role } = form;
    await register({ fullName: name, email, password, role });
    await api.post("/otp/send-otp", { email });
    toast.success("Account created! OTP sent to your email.");
    navigate("/verify-otp", { state: { email } });
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    setLoading(false);
  }
};
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-surface-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-200">
            <span className="text-white font-bold font-display text-lg">LH</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-surface-900">Create account</h1>
          <p className="text-surface-500 text-sm mt-1">Join LabourHire today</p>
        </div>
 
        <div className="card p-6 shadow-xl shadow-surface-200/60">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              icon={FiUser}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
              required
            />
 
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              icon={FiMail}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              required
            />
 
            {/* Role Select */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-surface-700">
                I am a <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "LABOUR", label: "Worker / Labour", icon: "👷" },
                  { value: "CONTRACTOR", label: "Contractor / Employer", icon: "🏗️" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: opt.value })}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      form.role === opt.value
                        ? "border-primary-500 bg-primary-50"
                        : "border-surface-200 hover:border-surface-300"
                    }`}
                  >
                    <div className="text-xl mb-1">{opt.icon}</div>
                    <p className="text-xs font-medium text-surface-800 leading-tight">{opt.label}</p>
                  </button>
                ))}
              </div>
            </div>
 
            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-surface-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FiLock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`input-field pl-9 pr-10 ${errors.password ? "border-red-400 focus:ring-red-400" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            </div>
 
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              icon={FiLock}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              error={errors.confirmPassword}
              required
            />
 
            <Button type="submit" loading={loading} className="w-full justify-center">
              Create Account
            </Button>
          </form>
        </div>
 
        <p className="text-center text-sm text-surface-500 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
 