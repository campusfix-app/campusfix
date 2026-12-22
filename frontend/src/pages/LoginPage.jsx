import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const routeLocation = useLocation();
  const [userName, setUserName] = useState(routeLocation.state?.userName ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();

    if (!userName.trim() || !password) {
      setError(
        "Please enter the username and password you used to create your account. If you haven't registered yet, create an account first.",
      );
      return;
    }

    setError("");
    setIsLoading(true);

    try {
      const result = await login({
        userName: userName.trim(),
        password,
      });

      const loggedUser = result?.user;
      const isStaff =
        loggedUser?.role === "ADMIN" || loggedUser?.role === "STAFF";
      if (!isStaff && loggedUser?.mustChangePassword) {
        navigate("/change-password", { replace: true });
        return;
      }

      const from = routeLocation.state?.from;
      const returnPath = typeof from === "string" ? from : from?.pathname;
      navigate(returnPath || "/", { replace: true });
    } catch (error) {
      if (error?.message === "Something went wrong.") {
        setError("Something went wrong. Contact our support team.");
      } else if (error?.message === "Invalid username or password.") {
        setError(
          "Invalid username or password. Please check your credentials and try again.",
        );
      } else {
        setError("We couldn't connect to the login service. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="mx-auto max-w-md"
    >
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Welcome back</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <div className="space-y-2">
          <label htmlFor="userName" className="block text-sm font-semibold">
            Username
          </label>
          <input
            id="userName"
            name="userName"
            type="text"
            autoComplete="username"
            placeholder="Enter your username"
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="password" className="block text-sm font-semibold">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-muted underline decoration-muted/40 underline-offset-4 hover:text-ink"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 pr-12 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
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
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="min-h-[44px] w-full rounded-xl bg-[#C8F135] px-4 py-3 font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-70"
        >
          {isLoading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        New here?{" "}
        <Link
          to="/register"
          state={
            routeLocation.state?.from
              ? { from: routeLocation.state.from }
              : undefined
          }
          className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
        >
          Create an account
        </Link>
      </p>

      <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted">
        <Link
          to="/help/privacy"
          className="underline decoration-muted/40 underline-offset-4 hover:text-ink"
        >
          Privacy
        </Link>
        <Link
          to="/help/terms"
          className="underline decoration-muted/40 underline-offset-4 hover:text-ink"
        >
          Terms
        </Link>
      </div>
    </motion.section>
  );
}

export default LoginPage;
