import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { authService } from "../../services/authService";
import { getErrorMessage } from "../../utils/helpers";
import Button from "../../components/common/Button";
 
export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
 
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const inputRefs = useRef([]);
 
  useEffect(() => {
    if (!email) navigate("/register");
  }, [email, navigate]);
 
  useEffect(() => {
    const timer = countdown > 0 && setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);
 
  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };
 
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
 
  const handlePaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (text.length > 0) {
      const arr = text.split("").concat(Array(6).fill("")).slice(0, 6);
      setOtp(arr);
      inputRefs.current[Math.min(text.length, 5)]?.focus();
    }
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }
    setLoading(true);
    try {
      await authService.verifyOTP(email, code);
      toast.success("Email verified! Please log in.");
      navigate("/login");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
 
  const handleResend = async () => {
    setResendLoading(true);
    try {
      await authService.resendOTP(email);
      toast.success("New OTP sent to your email");
      setCountdown(60);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setResendLoading(false);
    }
  };
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-surface-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">📧</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-surface-900">Verify your email</h1>
          <p className="text-surface-500 text-sm mt-1">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-surface-700">{email}</span>
          </p>
        </div>
 
        <div className="card p-6 shadow-xl shadow-surface-200/60">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-3 text-center">
                Enter verification code
              </label>
              <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={`w-11 h-13 text-center text-xl font-bold border-2 rounded-xl focus:outline-none transition-all
                      ${digit ? "border-primary-500 bg-primary-50 text-primary-700" : "border-surface-200 bg-white text-surface-800"}
                      focus:border-primary-500 focus:ring-2 focus:ring-primary-100`}
                    style={{ height: "52px" }}
                  />
                ))}
              </div>
            </div>
 
            <Button type="submit" loading={loading} className="w-full justify-center">
              Verify Email
            </Button>
          </form>
 
          <div className="mt-4 text-center">
            {countdown > 0 ? (
              <p className="text-sm text-surface-400">
                Resend code in <span className="font-medium text-surface-600">{countdown}s</span>
              </p>
            ) : (
              <button
                onClick={handleResend}
                disabled={resendLoading}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
              >
                {resendLoading ? "Sending..." : "Resend code"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}