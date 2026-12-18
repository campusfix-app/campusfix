import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, FileText, LogOut, ThumbsUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getConfirmedIssues, getMyIssues } from "../api/issuesApi";

function StatTile({ label, value, icon: Icon, to }) {
  return (
    <Link
      to={to}
      className="rounded-3xl border border-line bg-surface p-4 transition duration-200 hover:-translate-y-1 hover:bg-chip hover:shadow-md"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-chip text-ink">
        <Icon size={18} aria-hidden="true" />
      </span>
      <p className="mt-3 text-3xl font-bold text-ink">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </Link>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <span className="text-sm text-muted">{value}</span>
    </div>
  );
}

function MePage() {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [mine, setMine] = useState(null); // null = not loaded / failed
  const [confirmed, setConfirmed] = useState(null); // null = not loaded / failed

  useEffect(() => {
    if (!isLoggedIn) return;
    let cancelled = false;

    getMyIssues()
      .then((d) => !cancelled && setMine(d))
      .catch(() => {}); // endpoint missing = tiles keep showing —
    getConfirmedIssues()
      .then((d) => !cancelled && setConfirmed(d))
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn]);

  const reportedCount = mine ? mine.length : "—";
  const confirmedCount = confirmed ? confirmed.length : "—";
  const resolvedCount = mine
    ? mine.filter((i) => i.status === "RESOLVED").length
    : "—";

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
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const initial = (
    user.firstName?.[0] ??
    user.userName?.[0] ??
    "?"
  ).toUpperCase();

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold tracking-tight text-ink">Me</h1>

      {/* Profile header */}
      <section className="flex flex-col items-center rounded-3xl border border-line bg-surface p-6 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-accent text-3xl font-bold text-ink">
          {initial}
        </span>
        <p className="mt-3 text-xl font-bold text-ink">
          {fullName || user.userName}
        </p>
        <p className="text-sm text-muted">@{user.userName}</p>
        <span className="mt-3 rounded-full bg-chip px-3 py-1 text-xs font-semibold text-ink">
          {user.role === "STUDENT" ? "Student" : user.role}
        </span>
      </section>

      {/* Stats: show — until the backend has /issue/mine and /issue/confirmed */}
      <section aria-label="Your activity" className="grid grid-cols-3 gap-3">
        <StatTile
          label="Reported"
          value={reportedCount}
          icon={FileText}
          to="/me/reports?tab=reported"
        />
        <StatTile
          label="Me toos"
          value={confirmedCount}
          icon={ThumbsUp}
          to="/me/reports?tab=confirmed"
        />
        <StatTile
          label="Resolved"
          value={resolvedCount}
          icon={CheckCircle2}
          to="/me/reports?tab=resolved"
        />
      </section>

      {/* Info rows */}
      <section className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
        <InfoRow label="Username" value={`@${user.userName}`} />
        <InfoRow label="App version" value="0.1.0" />
      </section>

      {/* Logout with confirm */}
      {confirming ? (
        <div className="space-y-3 rounded-3xl border border-red-200 bg-red-50 p-4 text-center">
          <p className="text-sm font-semibold text-red-800">
            Log out of CampusFix?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="min-h-[44px] flex-1 rounded-full border border-line bg-surface text-sm font-semibold text-ink hover:bg-chip"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] flex-1 rounded-full bg-red-600 text-sm font-semibold text-white hover:bg-red-700"
            >
              Log out
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-surface px-5 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          <LogOut size={16} aria-hidden="true" />
          Log out
        </button>
      )}
    </div>
  );
}

export default MePage;
