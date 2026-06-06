import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";
import { authService } from "../../services/authService";
import { getErrorMessage } from "../../utils/helpers";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
 
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError("Email is required"); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Invalid email"); return; }
    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success("Reset link sent to your email");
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
          <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">🔑</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-surface-900">Forgot password?</h1>
          <p className="text-surface-500 text-sm mt-1">
            {sent ? "Check your inbox for the reset link." : "Enter your email to receive a reset link."}
          </p>
        </div>
 
        <div className="card p-6 shadow-xl shadow-surface-200/60">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <span className="text-3xl">✉️</span>
              </div>
              <div>
                <p className="font-semibold text-surface-800">Email sent!</p>
                <p className="text-sm text-surface-500 mt-1">
                  We sent a password reset link to <span className="font-medium">{email}</span>.
                  Check your spam folder if you don't see it.
                </p>
              </div>
              <Button
                variant="secondary"
                className="w-full justify-center"
                onClick={() => setSent(false)}
              >
                Send again
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                icon={FiMail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error}
                required
              />
              <Button type="submit" loading={loading} className="w-full justify-center">
                Send Reset Link
              </Button>
            </form>
          )}
        </div>
 
        <div className="text-center mt-4">
          <Link
            to="/login"
            className="text-sm text-surface-500 hover:text-surface-700 flex items-center justify-center gap-1"
          >
            <FiArrowLeft size={14} /> Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}