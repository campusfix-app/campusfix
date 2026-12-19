import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, UserPen } from "lucide-react";
import { changePassword, changeUsername } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function SettingsPage() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";

  // Username form (students only)
  const [newUsername, setNewUsername] = useState(user?.userName ?? "");
  const [savingUser, setSavingUser] = useState(false);
  const [userError, setUserError] = useState("");

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState("");

  async function handleUsernameSubmit(e) {
    e.preventDefault();
    const trimmed = newUsername.trim();
    if (trimmed.length < 3 || !/^[A-Za-z0-9_]+$/.test(trimmed)) {
      setUserError(
        "Username must be 3+ characters (letters, numbers, underscores only).",
      );
      return;
    }

    try {
      setSavingUser(true);
      setUserError("");
      const result = await changeUsername({ newUsername: trimmed });
      if (result?.user) {
        setUser(result.user);
      }
      showToast({ type: "success", message: "Username updated." });
    } catch (err) {
      setUserError(err.message || "Could not update username.");
    } finally {
      setSavingUser(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (!currentPassword) {
      setPassError("Current password is required.");
      return;
    }
    if (newPassword.length < 8) {
      setPassError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError("New passwords don't match.");
      return;
    }

    try {
      setSavingPass(true);
      setPassError("");
      await changePassword({
        currentPassword,
        newPassword,
        role: user?.role,
      });
      showToast({
        type: "success",
        message: "Password changed. Please log in again.",
      });
      await logout().catch(() => {});
      navigate("/login", { replace: true });
    } catch (err) {
      setPassError(
        err.message ||
          "Could not change password. Please check your current password.",
      );
    } finally {
      setSavingPass(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-line bg-bg px-3 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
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

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isStaff
            ? "Change your staff account password."
            : "Update your username or change your password."}
        </p>
      </div>

      {/* Change Username (Students) */}
      {!isStaff && (
        <form
          onSubmit={handleUsernameSubmit}
          className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <UserPen size={18} aria-hidden="true" />
            Change username
          </h2>

          <label className="block space-y-1.5 text-sm font-semibold text-ink">
            <span>New username</span>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Letters, numbers, underscores"
              className={inputClass}
            />
          </label>

          {userError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {userError}
            </p>
          )}

          <button
            type="submit"
            disabled={savingUser}
            className="min-h-[44px] w-full rounded-full bg-accent px-5 text-sm font-bold text-ink transition hover:brightness-95 disabled:opacity-50"
          >
            {savingUser ? "Saving..." : "Save username"}
          </button>
        </form>
      )}

      {/* Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
          <KeyRound size={18} aria-hidden="true" />
          Change password
        </h2>

        <div className="space-y-1.5">
          <label
            htmlFor="currentPassword"
            className="block text-sm font-semibold text-ink"
          >
            Current password
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              type={showCurrent ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowCurrent((v) => !v)}
              aria-label={showCurrent ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
            >
              {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="newPassword"
            className="block text-sm font-semibold text-ink"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showNew ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowNew((v) => !v)}
              aria-label={showNew ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
            >
              {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <p className="text-xs text-muted">At least 8 characters.</p>
        </div>

        <label className="block space-y-1.5 text-sm font-semibold text-ink">
          <span>Confirm new password</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {passError && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {passError}
          </p>
        )}

        <button
          type="submit"
          disabled={savingPass}
          className="min-h-[44px] w-full rounded-full bg-ink px-5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {savingPass ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}

export default SettingsPage;
