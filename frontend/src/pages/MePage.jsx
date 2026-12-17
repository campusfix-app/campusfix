import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function MePage() {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // local state is cleared in finally, so just move on
    }
    navigate("/");
  }

  if (loading) {
    return <div role="status" aria-label="Loading profile" />;
  }

  // Logged out
  if (!isLoggedIn) {
    return (
      <div className="space-y-6">
        <h1 className="text-4xl font-bold tracking-tight text-ink">Me</h1>
        <div className="rounded-3xl border border-line bg-surface p-6 text-center">
          <h2 className="text-xl font-bold text-ink">You're not logged in</h2>
          <p className="mt-1 text-sm text-muted">
            Log in to report issues and add your voice.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-ink hover:brightness-95"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-chip"
            >
              Create account
            </Link>
          </div>
        </div>
        <Link
          to="/staff/login"
          className="block text-center text-sm text-muted underline"
        >
          Staff login
        </Link>
      </div>
    );
  }

  // Logged in
  const initial = (
    user.firstName?.[0] ??
    user.userName?.[0] ??
    "?"
  ).toUpperCase();

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold tracking-tight text-ink">Me</h1>

      <div className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-5">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-xl font-bold text-ink">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-ink">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-sm text-muted">@{user.userName}</p>
        </div>
      </div>

      {/* TODO: My reports list, needs a backend endpoint (GET /issue/mine) */}

      <button
        type="button"
        onClick={handleLogout}
        className="min-h-[44px] w-full rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-chip"
      >
        Log out
      </button>
    </div>
  );
}

export default MePage;
