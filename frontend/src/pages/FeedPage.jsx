import { useEffect, useMemo, useState } from "react";
import { ClipboardCheck, Clock3, Layers, X, Search } from "lucide-react";
import { confirmIssue, getIssues, searchIssues } from "../api/issuesApi";
import IssueCard from "../components/IssueCard";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Lab", value: "LAB" },
  { label: "Library", value: "LIBRARY" },
  { label: "Class", value: "CLASS" },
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

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false); // the list failed to load
  const [reloadKey, setReloadKey] = useState(0); // changing it reloads the list
  const [filter, setFilter] = useState("ALL");
  const [toast, setToast] = useState(null); // { type: "success" | "error", message }
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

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

  // Hide the toast after 4 seconds
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);
  // Debounce the search query to avoid excessive filtering while typing
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  function retry() {
    setLoading(true);
    setLoadError(false);
    setReloadKey((key) => key + 1);
  }

  const visibleIssues = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = issues.filter((issue) => {
      const matchesArea = filter === "ALL" || issue.areaType === filter;
      const matchesQuery =
        !q ||
        [issue.title, issue.description, issue.room, issue.buildingName]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(q));
      return matchesArea && matchesQuery;
    });

    return [...filtered].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [issues, filter, query]);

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
      setToast({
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
        setToast({
          type: "success",
          message: "You've already reported this issue.",
        });
        return;
      }
      setToast({
        type: "error",
        message: err.message || "Couldn't add your report. Try again.",
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-ink">
            Campus issues
          </h1>
          <p className="mt-1 text-base text-muted">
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

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink">Latest reports</h2>
          <span className="text-xs font-medium text-muted">
            Most recent first
          </span>
        </div>

        {loading ? (
          <div className="space-y-3" aria-label="Loading issues">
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
              {filter === "ALL"
                ? "No issues reported yet. Report something new."
                : `No issues reported for ${filterLabel}. Try another filter or report something new.`}
            </p>
            {filter !== "ALL" && (
              <button
                type="button"
                onClick={() => setFilter("ALL")}
                className="mt-4 min-h-[44px] rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-chip"
              >
                View all issues
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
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

      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-24 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-line bg-surface text-ink"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="rounded-full p-1 hover:bg-black/5"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export default FeedPage;
