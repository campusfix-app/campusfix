import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { motion } from "framer-motion";

const USERNAME_REGEX = /^[A-Za-z0-9_]+$/;

function normalizeUsername(raw) {
  return raw.trim().replace(/^@+/, "");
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
  const [lastNameTouched, setLastNameTouched] = useState(false);
  const [userNameTouched, setUserNameTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [rulesError, setRulesError] = useState("");
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  function getFirstNameClientError() {
    if (!firstNameTouched) return "";
    const trimmed = firstName.trim();
    if (!trimmed) return "First name is required.";
    if (trimmed.length < 2) return "First name must be at least 2 characters.";
    return "";
  }

  function getLastNameClientError() {
    if (!lastNameTouched) return "";
    const trimmed = lastName.trim();
    if (trimmed && trimmed.length < 2) {
      return "Last name must be at least 2 characters.";
    }
    return "";
  }

  function getUsernameClientError() {
    if (!userNameTouched) return "";
    const clean = normalizeUsername(userName);
    if (!clean) return "Username is required.";
    if (clean.length < 3) return "Username must be at least 3 characters.";
    if (!USERNAME_REGEX.test(clean)) {
      return "Username can only contain letters, numbers, and underscores.";
    }
    return "";
  }

  function getPasswordClientError() {
    if (!passwordTouched) return "";
    if (!password) return "Password is required.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    return "";
  }

  function getConfirmClientError() {
    if (!confirmTouched) return "";
    if (confirmPassword !== password) return "Passwords don't match.";
    return "";
  }

  const firstNameError =
    getFirstNameClientError() || serverFieldErrors.firstName || "";
  const lastNameError =
    getLastNameClientError() || serverFieldErrors.lastName || "";
  const userNameError =
    getUsernameClientError() || serverFieldErrors.username || "";
  const passwordError =
    getPasswordClientError() || serverFieldErrors.password || "";
  const confirmError = getConfirmClientError();

  function clearServerField(field) {
    if (serverFieldErrors[field]) {
      setServerFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isLoading) return;

    setFirstNameTouched(true);
    setLastNameTouched(true);
    setUserNameTouched(true);
    setPasswordTouched(true);
    setConfirmTouched(true);
    setServerFieldErrors({});
    setFormError("");

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanUser = normalizeUsername(userName);
    if (cleanUser !== userName) {
      setUserName(cleanUser);
    }

    const hasInvalidField =
      cleanFirst.length < 2 ||
      (cleanLast.length > 0 && cleanLast.length < 2) ||
      cleanUser.length < 3 ||
      !USERNAME_REGEX.test(cleanUser) ||
      password.length < 8 ||
      password !== confirmPassword;

    if (hasInvalidField) {
      return;
    }

    if (!agreedToRules) {
      setRulesError("You need to agree to continue");
      return;
    }

    setRulesError("");
    setIsLoading(true);

    try {
      await registerUser({
        firstName: cleanFirst,
        lastName: cleanLast || null,
        userName: cleanUser,
        password,
      });

      navigate("/login");
    } catch (error) {
      const msg = (error.message || "").toLowerCase();
      const mapped = {};

      if (error.fieldErrors && typeof error.fieldErrors === "object") {
        for (const [key, value] of Object.entries(error.fieldErrors)) {
          if (value) mapped[key] = value;
        }
      }

      if (
        error.status === 409 ||
        msg.includes("already exists") ||
        msg.includes("already taken")
      ) {
        mapped.username = "That username is already taken";
      }

      if (Object.keys(mapped).length > 0) {
        setServerFieldErrors(mapped);
        setFormError("");
      } else {
        setFormError(
          error.message || "Couldn't create your account. Please try again.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "min-h-[44px] w-full rounded-xl border bg-surface px-3 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-accent/50";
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
      <h1 className="text-3xl font-bold tracking-tight text-ink">
        Create your account
      </h1>
      <p className="mb-5 mt-2 text-sm text-muted">
        Report issues and add your voice.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-line bg-surface p-5 shadow-sm"
      >
        {/* First Name */}
        <div className="space-y-2">
          <label htmlFor="firstName" className="block text-sm font-semibold text-ink">
            First Name *
          </label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            value={firstName}
            aria-invalid={Boolean(firstNameError)}
            aria-describedby={firstNameError ? "first-name-error" : undefined}
            onChange={(e) => {
              setFirstName(e.target.value);
              clearServerField("firstName");
            }}
            onBlur={() => setFirstNameTouched(true)}
            className={`${inputClass}${
              firstNameError ? invalidInputClass : " border-line"
            }`}
            placeholder="Enter first name"
          />
          {firstNameError && (
            <p
              id="first-name-error"
              role="alert"
              className="text-sm font-medium text-red-600"
            >
              {firstNameError}
            </p>
          )}
        </div>

        {/* Last Name */}
        <div className="space-y-2">
          <label htmlFor="lastName" className="block text-sm font-semibold text-ink">
            Last Name (Optional)
          </label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            value={lastName}
            aria-invalid={Boolean(lastNameError)}
            aria-describedby={lastNameError ? "last-name-error" : undefined}
            onChange={(e) => {
              setLastName(e.target.value);
              clearServerField("lastName");
            }}
            onBlur={() => setLastNameTouched(true)}
            className={`${inputClass}${
              lastNameError ? invalidInputClass : " border-line"
            }`}
            placeholder="Enter last name"
          />
          {lastNameError && (
            <p
              id="last-name-error"
              role="alert"
              className="text-sm font-medium text-red-600"
            >
              {lastNameError}
            </p>
          )}
        </div>

        {/* Username */}
        <div className="space-y-2">
          <label htmlFor="userName" className="block text-sm font-semibold text-ink">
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
            aria-describedby={
              userNameError ? "username-error username-hint" : "username-hint"
            }
            onChange={(e) => {
              setUserName(e.target.value);
              clearServerField("username");
            }}
            onBlur={() => {
              setUserNameTouched(true);
              const clean = normalizeUsername(userName);
              if (clean !== userName) setUserName(clean);
            }}
            className={`${inputClass}${
              userNameError ? invalidInputClass : " border-line"
            }`}
          />
          <p id="username-hint" className="text-xs text-muted">
            Letters, numbers and underscores only.
          </p>
          {userNameError && (
            <p
              id="username-error"
              role="alert"
              className="text-sm font-medium text-red-600"
            >
              {userNameError}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <label
            htmlFor="registerPassword"
            className="block text-sm font-semibold text-ink"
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
              onChange={(event) => {
                setPassword(event.target.value);
                clearServerField("password");
              }}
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
            <p
              id="password-error"
              role="alert"
              className="text-sm font-medium text-red-600"
            >
              {passwordError}
            </p>
          ) : (
            <p className="text-xs text-muted">At least 8 characters.</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold text-ink"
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
              aria-invalid={Boolean(confirmError)}
              aria-describedby={
                confirmError ? "confirm-password-error" : undefined
              }
              onChange={(event) => setConfirmPassword(event.target.value)}
              onBlur={() => setConfirmTouched(true)}
              className={`${passwordInputClass}${
                confirmError ? invalidInputClass : " border-line"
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
          {confirmError && (
            <p
              id="confirm-password-error"
              role="alert"
              className="text-sm font-medium text-red-600"
            >
              {confirmError}
            </p>
          )}
        </div>

        <p className="flex items-start gap-2 text-xs leading-5 text-muted">
          <LockKeyhole
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>Other students can&apos;t see your name. Facilities staff can.</span>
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
            <li>No multiple accounts to inflate &quot;Me too&quot; counts.</li>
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
                Terms &amp; Rules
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
          className="min-h-[44px] w-full rounded-xl bg-accent px-4 py-3 font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-50"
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
    </motion.section>
  );
}

export default RegisterPage;
