import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { motion } from "framer-motion";

function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [showConnectionToast, setShowConnectionToast] = useState(false);
  const navigate = useNavigate();

  const passwordTooShort = passwordTouched && password.length < 8;
  const passwordsDoNotMatch = confirmTouched && confirmPassword !== password;

  async function handleSubmit(event) {
    event.preventDefault();

    setPasswordTouched(true);
    setConfirmTouched(true);
    setShowConnectionToast(false);

    if (!firstName.trim() || !userName.trim()) {
      setFormError("First name and username are required.");
      return;
    }

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords don't match.");
      return;
    }

    setFormError("");
    setIsLoading(true);

    try {
      await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        userName: userName.trim(),
        password,
      });

      navigate("/login");
    } catch (error) {
      setShowConnectionToast(false);
      setFormError(
        error.message || "Couldn't create your account. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-xl border bg-white px-3 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50";
  const passwordInputClass = `${inputClass} pr-12`;
  const invalidInputClass =
    " border-red-500 focus:border-red-500 focus:ring-red-100";

  return (
    <motion.section
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="mx-auto max-w-md pb-24"
    >
      <h1 className="text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mb-5 mt-2 text-sm text-muted">
        Report issues and add your voice.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        {/* I want to change the full name field */}
        <div className="space-y-2">
          <label htmlFor="firstName" className="block text-sm font-semibold">
            First Name *
          </label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className={`${inputClass} border-line`}
            placeholder="Enter first name"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="lastName" className="block text-sm font-semibold">
            Last Name (Optional)
          </label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className={`${inputClass} border-line`}
            placeholder="Enter last name"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="userName" className="block text-sm font-semibold">
            Username *
          </label>
          <input
            id="userName"
            name="userName"
            type="text"
            autoComplete="username"
            placeholder="Choose a username"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className={`${inputClass} border-line`}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="registerPassword"
            className="block text-sm font-semibold"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="registerPassword"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              aria-invalid={passwordTooShort}
              aria-describedby={passwordTooShort ? "password-error" : undefined}
              onChange={(event) => setPassword(event.target.value)}
              onBlur={() => setPasswordTouched(true)}
              className={`${passwordInputClass}${
                passwordTooShort ? invalidInputClass : " border-line"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {showPassword ? (
                <EyeOff size={19} aria-hidden="true" />
              ) : (
                <Eye size={19} aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordTooShort ? (
            <p id="password-error" className="text-sm font-medium text-red-600">
              Password must be at least 8 characters.
            </p>
          ) : (
            <p className="text-xs text-muted">At least 8 characters.</p>
          )}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              aria-invalid={passwordsDoNotMatch}
              aria-describedby={
                passwordsDoNotMatch ? "confirm-password-error" : undefined
              }
              onChange={(event) => setConfirmPassword(event.target.value)}
              onBlur={() => setConfirmTouched(true)}
              className={`${passwordInputClass}${
                passwordsDoNotMatch ? invalidInputClass : " border-line"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((visible) => !visible)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              aria-pressed={showConfirmPassword}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {showConfirmPassword ? (
                <EyeOff size={19} aria-hidden="true" />
              ) : (
                <Eye size={19} aria-hidden="true" />
              )}
            </button>
          </div>
          {passwordsDoNotMatch && (
            <p
              id="confirm-password-error"
              className="text-sm font-medium text-red-600"
            >
              Passwords don't match
            </p>
          )}
        </div>

        <p className="flex items-start gap-2 text-xs leading-5 text-muted">
          <LockKeyhole
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>Other students can't see your name. Facilities staff can.</span>
        </p>

        {formError && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="min-h-[44px] w-full rounded-xl bg-[#C8F135] px-4 py-3 font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-70"
        >
          {isLoading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
        >
          Log in
        </Link>
      </p>

      {showConnectionToast && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800 shadow-lg"
        >
          Couldn't create your account. Check your connection and try again.
        </div>
      )}
    </motion.section>
  );
}

export default RegisterPage;
