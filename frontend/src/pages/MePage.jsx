import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronRight,
  FileText,
  Info,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  ThumbsUp,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getConfirmedIssues, getMyIssues } from "../api/issuesApi";

function StatTile({
  label,
  value,
  icon: Icon,
  iconBg = "bg-chip text-ink",
  to,
}) {
  return (
    <Link
      to={to}
      className="rounded-3xl border border-line bg-surface p-3 shadow-sm transition duration-200 hover:-translate-y-1 hover:bg-chip hover:shadow-md sm:p-4"
    >
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${iconBg}`}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-bold text-ink sm:text-3xl">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </Link>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <span className="truncate text-sm text-muted">{value}</span>
    </div>
  );
}

function HelpSection() {
  const rows = [
    { to: "/help/about", label: "About CampusFix", icon: Info },
    { to: "/help/contact", label: "Contact", icon: Mail },
    { to: "/help/privacy", label: "Privacy Policy", icon: ShieldCheck },
    { to: "/help/terms", label: "Terms & Rules", icon: FileText },
  ];

  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-muted">
        Help & About
      </h2>
      <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <Link
              key={row.to}
              to={row.to}
              className="flex min-h-[52px] items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ink"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-ink">
                <Icon size={17} className="text-muted" aria-hidden="true" />
                {row.label}
              </span>
              <ChevronRight
                size={17}
                className="text-muted"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// "@eyosiyas" for normal usernames, but never "@admin@campusfix.edu"
function formatHandle(userName = "") {
  return userName.includes("@") ? userName : `@${userName}`;
}

function roleLabel(role) {
  if (role === "STUDENT") return "Student";
  if (role === "STAFF") return "Staff";
  if (role === "ADMIN") return "Admin";
  return role;
}

function MePage() {
  const { user, isLoggedIn, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [mine, setMine] = useState(null); // null = not loaded / failed
  const [confirmed, setConfirmed] = useState(null); // null = not loaded / failed

  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";

  useEffect(() => {
    // staff/admin don't report issues, so skip the student calls
    if (!isLoggedIn || isStaff) return;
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
  }, [isLoggedIn, isStaff]);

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
      <div className="mx-auto max-w-xl space-y-6">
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
        <HelpSection />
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

  const isEmailHandle = user.userName?.includes("@");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Me
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isStaff
            ? "Manage your staff account and jump to the review desk."
            : "Your profile, reported issues, and activity."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-5 md:items-start">
        {/* Left column: Profile card + primary CTA */}
        <div className="space-y-4 md:col-span-2">
          <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
            <div className="h-20 bg-gradient-to-r from-accent/45 via-accent/20 to-chip" />
            <div className="flex flex-col items-center px-6 pb-6 text-center">
              <span className="-mt-10 grid h-20 w-20 place-items-center rounded-full bg-accent text-3xl font-bold text-ink ring-4 ring-surface">
                {initial}
              </span>
              <p className="mt-3 max-w-full truncate text-xl font-bold capitalize text-ink">
                {fullName || user.userName}
              </p>
              <p className="max-w-full truncate text-sm text-muted">
                {formatHandle(user.userName)}
              </p>
              <span
                className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  isStaff ? "bg-accent/25 text-ink" : "bg-chip text-ink"
                }`}
              >
                {isStaff ? (
                  <ShieldCheck size={14} aria-hidden="true" />
                ) : (
                  <UserIcon size={14} aria-hidden="true" />
                )}
                {roleLabel(user.role)}
              </span>
            </div>
          </section>

          {isStaff ? (
            <Link
              to="/staff"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-ink shadow-sm transition hover:brightness-95"
            >
              <LayoutDashboard size={18} aria-hidden="true" />
              Open Staff Dashboard
            </Link>
          ) : (
            <Link
              to="/report"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-ink shadow-sm transition hover:brightness-95"
            >
              <Plus size={18} aria-hidden="true" />
              Report an issue
            </Link>
          )}
        </div>

        {/* Right column: Stats + Account details + Logout */}
        <div className="space-y-5 md:col-span-3">
          {!isStaff && (
            <section
              aria-label="Your activity"
              className="grid grid-cols-3 gap-3"
            >
              <StatTile
                label="Reported"
                value={reportedCount}
                icon={FileText}
                iconBg="bg-accent/30 text-ink"
                to="/me/reports?tab=reported"
              />
              <StatTile
                label="Me toos"
                value={confirmedCount}
                icon={ThumbsUp}
                iconBg="bg-blue-50 text-blue-700"
                to="/me/reports?tab=confirmed"
              />
              <StatTile
                label="Resolved"
                value={resolvedCount}
                icon={CheckCircle2}
                iconBg="bg-emerald-50 text-emerald-700"
                to="/me/reports?tab=resolved"
              />
            </section>
          )}

          {/* Account & App info */}
          <section className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
            <InfoRow
              label={isEmailHandle ? "Email" : "Username"}
              value={formatHandle(user.userName)}
            />
            <InfoRow label="Role" value={roleLabel(user.role)} />
            <InfoRow label="Facilities help" value="campusfixhelp@gmail.com" />
            <InfoRow label="App version" value="1.0.0" />
          </section>

          <Link
            to="/change-password"
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-3.5 shadow-sm transition hover:bg-chip"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-ink">
              <KeyRound size={17} className="text-muted" aria-hidden="true" />
              Change password
            </span>
            <ChevronRight size={17} className="text-muted" aria-hidden="true" />
          </Link>

          <Link
            to="/settings"
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-3.5 shadow-sm transition hover:bg-chip"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-ink">
              <Settings size={17} className="text-muted" aria-hidden="true" />
              Settings (Username & Password)
            </span>
            <ChevronRight size={17} className="text-muted" aria-hidden="true" />
          </Link>

          <HelpSection />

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
      </div>
    </div>
  );
}

export default MePage;
