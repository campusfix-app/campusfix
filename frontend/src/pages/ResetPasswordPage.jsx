import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { resetPassword } from "../api/authApi";
import { useToast } from "../context/ToastContext";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [token, setToken] = useState(searchParams.get("token") ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isStaff, setIsStaff] = useState(Boolean(location.state?.isStaff));
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (token.trim().length < 16) {
      setError("Please enter a valid reset token.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await resetPassword({
        token: token.trim(),
        newPassword,
        isStaff,
      });
      showToast({
        type: "success",
        message: "Password reset! You can now log in.",
      });
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message || "Reset token is invalid or expired.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-5">
      <div>
        <Link
          to="/forgot-password"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Reset password
        </h1>
        <p className="mt-1 text-sm text-muted">
          Paste your reset token and choose a new password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <label className="block space-y-2 text-sm font-semibold text-ink">
          <span>Reset token</span>
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
          />
        </label>

        <div className="space-y-2">
          <label
            htmlFor="resetNewPassword"
            className="block text-sm font-semibold text-ink"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="resetNewPassword"
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 pr-11 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-muted">At least 8 characters.</p>
        </div>

        <label className="block space-y-2 text-sm font-semibold text-ink">
          <span>Confirm new password</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
          />
        </label>

        <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={isStaff}
            onChange={(e) => setIsStaff(e.target.checked)}
            className="h-4 w-4 rounded border-line accent-ink"
          />
          This is a staff / admin account
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-xl bg-[#C8F135] px-4 py-3 font-bold text-ink transition hover:brightness-95 disabled:opacity-60"
        >
          {submitting ? "Resetting..." : "Reset password"}
        </button>
      </form>
    </section>
  );
}

export default ResetPasswordPage;
