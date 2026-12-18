import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Clock3, Layers, Search } from "lucide-react";
import { confirmIssue, getIssues } from "../api/issuesApi";
import IssueCard from "../components/IssueCard";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Lab", value: "LAB" },
  { label: "Library", value: "LIBRARY" },
  { label: "Class", value: "CLASS" },
];

const STATUS_FILTERS = [
  { label: "All statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Resolved", value: "RESOLVED" },
];

const SORT_OPTIONS = [
  { label: "Most recent first", value: "RECENT" },
  { label: "Most reported", value: "REPORTS" },
  { label: "Overdue first", value: "OVERDUE" },
];

function StatTile({ label, value, icon: Icon, highlight = false }) {
  return (
    <div
      className={`rounded-3xl p-5 ${
        highlight ? "bg-accent" : "border border-line bg-surface"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-base font-semibold text-ink">{label}</p>
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ${
            highlight ? "bg-white/50 text-ink" : "bg-red-50 text-red-600"
          }`}
        >
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-4xl font-bold text-ink">{value}</p>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-3xl border border-line bg-surface p-5">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 rounded-xl bg-line" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 rounded bg-line" />
          <div className="h-4 w-2/3 rounded bg-line" />
        </div>
      </div>
      <div className="mt-4 h-3 w-full rounded bg-line" />
      <div className="mt-4 flex gap-2">
        <div className="h-7 w-16 rounded-full bg-line" />
        <div className="h-7 w-20 rounded-full bg-line" />
      </div>
    </div>
  );
}

function FeedPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  const { showToast } = useToast();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false); // the list failed to load
  const [reloadKey, setReloadKey] = useState(0); // changing it reloads the list
  const [filter, setFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("RECENT");
  const [query, setQuery] = useState("");

  // Load the issues (runs again when "Try again" changes reloadKey)
  useEffect(() => {
    let cancelled = false;

    getIssues()
      .then((data) => {
        if (!cancelled) setIssues(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retry() {
    setLoading(true);
    setLoadError(false);
    setReloadKey((key) => key + 1);
  }

  const visibleIssues = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = issues.filter((issue) => {
      const matchesArea = filter === "ALL" || issue.areaType === filter;
      const matchesStatus =
        statusFilter === "ALL" || issue.status === statusFilter;
      const matchesQuery =
        !q ||
        [issue.title, issue.description, issue.room, issue.buildingName]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(q));
      return matchesArea && matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "REPORTS") {
        const diff = (b.reportCount ?? 1) - (a.reportCount ?? 1);
        if (diff !== 0) return diff;
      } else if (sortBy === "OVERDUE") {
        const aOverdue = a.escalated && a.status !== "RESOLVED" ? 1 : 0;
        const bOverdue = b.escalated && b.status !== "RESOLVED" ? 1 : 0;
        if (bOverdue !== aOverdue) return bOverdue - aOverdue;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [issues, filter, statusFilter, sortBy, query]);

  // TODO: replace with GET /api/stats (these only count the loaded issues)
  const openCount = issues.filter(
    (issue) => issue.status === "PENDING" || issue.status === "IN_PROGRESS",
  ).length;
  const overdueCount = issues.filter(
    (issue) => issue.escalated && issue.status !== "RESOLVED",
  ).length;

  const filterLabel = FILTERS.find((f) => f.value === filter)?.label;

  async function handleConfirm(issueId) {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location } });
      return;
    }
    try {
      const updated = await confirmIssue(issueId);
      setIssues((current) =>
        current.map((issue) =>
          issue.id === updated.id
            ? { ...issue, ...updated, hasReported: true }
            : issue,
        ),
      );
      showToast({
        type: "success",
        message: "Thanks for confirming this issue.",
      });
    } catch (err) {
      if (err.status === 409) {
        setIssues((current) =>
          current.map((i) =>
            i.id === issueId ? { ...i, hasReported: true } : i,
          ),
        );
        showToast({
          type: "success",
          message: "You've already reported this issue.",
        });
        return;
      }
      if (err.status === 401) {
        navigate("/login", { state: { from: location } });
        return;
      }
      showToast({
        type: "error",
        message: err.message || "Couldn't add your report. Try again.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Campus issues
          </h1>
          <p className="mt-1 text-sm text-muted sm:text-base">
            See what's broken and add your voice.
          </p>
        </div>
      </div>

      <section aria-label="Issue statistics" className="grid grid-cols-2 gap-3">
        {loading ? (
          <>
            <div className="h-32 animate-pulse rounded-3xl bg-line" />
            <div className="h-32 animate-pulse rounded-3xl bg-line" />
          </>
        ) : (
          <>
            <StatTile
              label="Open issues"
              value={openCount}
              icon={Layers}
              highlight
            />
            <StatTile label="Overdue" value={overdueCount} icon={Clock3} />
          </>
        )}
      </section>
      <div className="relative">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search issues, rooms, buildings"
          aria-label="Search issues"
          className="min-h-[48px] w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/30"
        />
      </div>
      <div
        role="group"
        aria-label="Filter by area"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-full px-5 text-sm font-semibold transition ${
                active
                  ? "bg-ink text-white"
                  : "border border-line bg-surface text-ink hover:bg-chip"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Status filter pills */}
      <div
        role="group"
        aria-label="Filter by status"
        className="flex flex-wrap gap-2"
      >
        {STATUS_FILTERS.map((s) => {
          const active = statusFilter === s.value;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatusFilter(s.value)}
              aria-pressed={active}
              className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition ${
                active
                  ? "bg-accent text-ink"
                  : "border border-line bg-surface text-muted hover:bg-chip hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink">Latest reports</h2>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-muted">
            <span className="sr-only">Sort issues</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort issues"
              className="min-h-[36px] rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div
            className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading issues"
          >
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <h3 className="font-bold text-red-800">Couldn't load issues</h3>
            <p className="mt-1 text-sm text-red-700">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 min-h-[44px] rounded-full bg-ink px-5 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : visibleIssues.length === 0 ? (
          <div className="rounded-3xl border border-line bg-surface p-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-chip text-ink">
              <ClipboardCheck size={26} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              Nothing broken here
            </h3>
            <p className="mt-1 text-sm text-muted">
              {query.trim() || statusFilter !== "ALL"
                ? "No issues match your current filters."
                : filter === "ALL"
                  ? "No issues reported yet. Report something new."
                  : `No issues reported for ${filterLabel}. Try another filter or report something new.`}
            </p>
            {(filter !== "ALL" ||
              statusFilter !== "ALL" ||
              query.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setFilter("ALL");
                  setStatusFilter("ALL");
                  setQuery("");
                }}
                className="mt-4 min-h-[44px] rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-chip"
              >
                View all issues
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleIssues.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                onConfirm={() => handleConfirm(issue.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default FeedPage;
