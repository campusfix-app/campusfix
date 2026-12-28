import { useRef, useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { motion } from "framer-motion";

function normalizeUsername(value) {
  return value.trim().replace(/^@/, "").trim();
}

function getValidationErrors({ firstName, lastName, userName, password, confirmPassword }) {
  const errors = {};
  const normalizedFirstName = firstName.trim();
  const normalizedLastName = lastName.trim();

  if (!normalizedFirstName) errors.firstName = "First name is required.";
  else if (normalizedFirstName.length < 2 || normalizedFirstName.length > 225) {
    errors.firstName = "First name must be between 2 and 225 characters.";
  }

  if (!userName) errors.username = "Username is required.";
  else if (userName.length < 3 || userName.length > 100) {
    errors.username = "Username must be between 3 and 100 characters.";
  } else if (!/^[A-Za-z0-9_]+$/.test(userName)) {
    errors.username = "Username can only contain letters, numbers, and underscores.";
  }

  if (password.length < 8 || password.length > 255) {
    errors.password = password.length < 8
      ? "Password must be at least 8 characters."
      : "Password must be no more than 255 characters.";
  }

  if (normalizedLastName && (normalizedLastName.length < 2 || normalizedLastName.length > 225)) {
    errors.lastName = "Last name must be between 2 and 225 characters.";
  }

  if (password !== confirmPassword) errors.confirmPassword = "Passwords don't match.";
  return errors;
}

function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [firstNameTouched, setFirstNameTouched] = useState(false);
  const [userNameTouched, setUserNameTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [rulesError, setRulesError] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showConnectionToast, setShowConnectionToast] = useState(false);
  const submissionInProgress = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  const firstNameError = fieldErrors.firstName || (firstNameTouched && !firstName.trim() ? "First name is required." : "");
  const lastNameError = fieldErrors.lastName || "";
  const userNameError = fieldErrors.username || (userNameTouched && !normalizeUsername(userName) ? "Username is required." : "");
  const passwordError = fieldErrors.password || (passwordTouched && password.length < 8 ? "Password must be at least 8 characters." : "");
  const passwordsDoNotMatch = Boolean(fieldErrors.confirmPassword || (confirmTouched && confirmPassword !== password));
  const confirmPasswordError = fieldErrors.confirmPassword || (passwordsDoNotMatch ? "Passwords don't match." : "");

  async function handleSubmit(event) {
    event.preventDefault();
    if (submissionInProgress.current) return;

    setFirstNameTouched(true);
    setUserNameTouched(true);
    setPasswordTouched(true);
    setConfirmTouched(true);
    setShowConnectionToast(false);
    const normalizedUserName = normalizeUsername(userName);
    setUserName(normalizedUserName);

    const validationErrors = getValidationErrors({
      firstName,
      lastName,
      userName: normalizedUserName,
      password,
      confirmPassword,
    });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setFormError("");
      return;
    }

    if (!agreedToRules) {
      setRulesError("You need to agree to continue");
      return;
    }

    setRulesError("");
    setFormError("");
    submissionInProgress.current = true;
    setIsLoading(true);

    try {
      await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        userName: normalizedUserName,
        password,
      });

      navigate("/login", {
        state: location.state?.from
          ? { from: location.state.from }
          : undefined,
      });
    } catch (error) {
      setShowConnectionToast(false);
      const backendFieldErrors = error.fieldErrors || {};
      const usernameConflict = error.status === 409 || /already exists|already taken/i.test(error.message || "");
      const mappedFieldErrors = { ...backendFieldErrors };
      if (usernameConflict) mappedFieldErrors.username = "That username is already taken";
      setFieldErrors(mappedFieldErrors);
      const hasFieldErrors = Object.keys(mappedFieldErrors).length > 0;
      setFormError(
        usernameConflict || (hasFieldErrors && error.message === "Validation failed")
          ? ""
          : error.message || "Couldn't create your account. Please try again.",
      );
    } finally {
      submissionInProgress.current = false;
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
        {/* First Name */}
        <div className="space-y-2">
          <label htmlFor="firstName" className="block text-sm font-semibold">
            First Name *
          </label>
          <input
            id="firstName"
            type="text"
            value={firstName}
            aria-invalid={Boolean(firstNameError)}
            aria-describedby={firstNameError ? "first-name-error" : undefined}
            onChange={(e) => { setFirstName(e.target.value); setFieldErrors((current) => ({ ...current, firstName: undefined })); }}
            onBlur={() => setFirstNameTouched(true)}
            className={`${inputClass}${
              firstNameError ? invalidInputClass : " border-line"
            }`}
            placeholder="Enter first name"
          />
          {firstNameError && (
            <p
              id="first-name-error"
              className="text-sm font-medium text-red-600"
            >
              {firstNameError}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="lastName" className="block text-sm font-semibold">
            Last Name (Optional)
          </label>
          <input
            id="lastName"
            type="text"
            value={lastName}
            aria-invalid={Boolean(lastNameError)}
            aria-describedby={lastNameError ? "last-name-error" : undefined}
            onChange={(e) => { setLastName(e.target.value); setFieldErrors((current) => ({ ...current, lastName: undefined })); }}
            className={`${inputClass}${lastNameError ? invalidInputClass : " border-line"}`}
            placeholder="Enter last name"
          />
          {lastNameError && <p id="last-name-error" className="text-sm font-medium text-red-600">{lastNameError}</p>}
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
            aria-invalid={Boolean(userNameError)}
            aria-describedby={userNameError ? "username-error" : "username-hint"}
            onChange={(e) => { setUserName(e.target.value); setFieldErrors((current) => ({ ...current, username: undefined })); }}
            onBlur={() => { setUserNameTouched(true); setUserName(normalizeUsername(userName)); }}
            className={`${inputClass}${
              userNameError ? invalidInputClass : " border-line"
            }`}
          />
          <p id="username-hint" className="text-xs text-muted">Letters, numbers and underscores only.</p>
          {userNameError && (
            <p
              id="username-error"
              className="text-sm font-medium text-red-600"
            >
              {userNameError}
            </p>
          )}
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
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "password-error" : undefined}
              onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined, confirmPassword: undefined })); }}
              onBlur={() => setPasswordTouched(true)}
              className={`${passwordInputClass}${
              passwordError ? invalidInputClass : " border-line"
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
          {passwordError ? (
            <p id="password-error" className="text-sm font-medium text-red-600">
              {passwordError}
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
              onChange={(event) => { setConfirmPassword(event.target.value); setFieldErrors((current) => ({ ...current, confirmPassword: undefined })); }}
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
              {confirmPasswordError}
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

        {/* Community rules summary */}
        <div className="space-y-2 rounded-2xl border border-line bg-chip/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ink">
            Community rules
          </p>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-ink/85">
            <li>No fake, joke, duplicate, or spam reports.</li>
            <li>No harassment, insults, or hate speech.</li>
            <li>No impersonating students or staff.</li>
            <li>No multiple accounts to inflate "Me too" counts.</li>
          </ul>
          <p className="text-xs font-medium text-muted">
            Accounts that break these rules can be suspended or banned.
          </p>
        </div>

        {/* Required consent checkbox */}
        <div className="space-y-1.5">
          <label
            htmlFor="agreeRules"
            className="flex min-h-[44px] cursor-pointer items-start gap-3 text-xs leading-5 text-ink"
          >
            <input
              id="agreeRules"
              type="checkbox"
              checked={agreedToRules}
              onChange={(e) => {
                setAgreedToRules(e.target.checked);
                if (e.target.checked) setRulesError("");
              }}
              className="mt-0.5 h-5 w-5 shrink-0 rounded border-line accent-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            />
            <span>
              I have read and agree to the{" "}
              <Link
                to="/help/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline decoration-ink/40 underline-offset-2 hover:decoration-ink"
              >
                Terms & Rules
              </Link>{" "}
              and the{" "}
              <Link
                to="/help/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline decoration-ink/40 underline-offset-2 hover:decoration-ink"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {rulesError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {rulesError}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading || !agreedToRules}
          className="min-h-[44px] w-full rounded-xl bg-[#C8F135] px-4 py-3 font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          to="/login"
          state={
            location.state?.from
              ? { from: location.state.from }
              : undefined
          }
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
