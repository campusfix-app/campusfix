import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldAlert } from "lucide-react";
import { changePassword } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function ChangePasswordPage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  const isForced = !isStaff && Boolean(user?.mustChangePassword);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function validateForm() {
    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = isForced
        ? "Temporary password is required."
        : "Current password is required.";
    }
    if (newPassword.length < 8) {
      errors.newPassword = "New password must be at least 8 characters.";
    } else if (newPassword === currentPassword) {
      errors.newPassword =
        "New password must be different from your current password.";
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = "New passwords don't match.";
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const errors = validateForm();
    setFieldErrors(errors);
    setServerError("");
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      setSubmitting(true);
      await changePassword({
        currentPassword,
        newPassword,
        role: user?.role,
      });
      await refreshUser();
      showToast({
        type: "success",
        message: "Password updated successfully.",
      });
      navigate("/", { replace: true });
    } catch (err) {
      setServerError(err.message || "Could not update password.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-5">
      {!isForced && (
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back
          </button>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Change password
        </h1>
        <p className="mt-1 text-sm text-muted">
          Choose a strong password with at least 8 characters.
        </p>
      </div>

      {isForced && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
        >
          <ShieldAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            You&apos;re using a temporary password. Choose a new one to continue.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="change-current-password"
            className="block text-sm font-semibold text-ink"
          >
            {isForced ? "Temporary password" : "Current password"}
          </label>
          <div className="relative">
            <input
              id="change-current-password"
              type={showCurrent ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value);
                if (fieldErrors.currentPassword) {
                  setFieldErrors((prev) => ({ ...prev, currentPassword: "" }));
                }
              }}
              className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3 pr-12 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-accent/50"
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              aria-label={
                showCurrent ? "Hide current password" : "Show current password"
              }
              aria-pressed={showCurrent}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.currentPassword && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {fieldErrors.currentPassword}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="change-new-password"
            className="block text-sm font-semibold text-ink"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="change-new-password"
              type={showNew ? "text" : "password"}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (fieldErrors.newPassword) {
                  setFieldErrors((prev) => ({ ...prev, newPassword: "" }));
                }
              }}
              className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3 pr-12 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-accent/50"
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              aria-label={
                showNew ? "Hide new password" : "Show new password"
              }
              aria-pressed={showNew}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.newPassword ? (
            <p role="alert" className="text-xs font-medium text-red-600">
              {fieldErrors.newPassword}
            </p>
          ) : (
            <p className="text-xs text-muted">At least 8 characters.</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="change-confirm-password"
            className="block text-sm font-semibold text-ink"
          >
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="change-confirm-password"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }
              }}
              className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3 pr-12 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-accent/50"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={
                showConfirm
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              aria-pressed={showConfirm}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-60"
        >
          <KeyRound size={16} aria-hidden="true" />
          {submitting ? "Updating..." : "Update password"}
        </button>
      </form>
    </section>
  );
}

export default ChangePasswordPage;
