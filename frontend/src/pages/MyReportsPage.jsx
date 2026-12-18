import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getConfirmedIssues, getMyIssues } from "../api/issuesApi";
import IssueCard from "../components/IssueCard";

const TITLES = {
  reported: "My reports",
  confirmed: "Issues I backed",
  resolved: "Resolved",
};

function MyReportsPage() {
  const [params] = useSearchParams();
  const tab = TITLES[params.get("tab")] ? params.get("tab") : "reported";

  const [mine, setMine] = useState([]);
  const [confirmed, setConfirmed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMyIssues(), getConfirmedIssues()])
      .then(([m, c]) => {
        if (cancelled) return;
        setMine(m);
        setConfirmed(c);
      })
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const list =
    tab === "confirmed"
      ? confirmed
      : tab === "resolved"
        ? mine.filter((i) => i.status === "RESOLVED")
        : mine;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        to="/me"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Me
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-ink">
        {TITLES[tab]}
      </h1>

      {loading ? (
        <div className="h-32 animate-pulse rounded-3xl bg-line" />
      ) : error ? (
        <p role="alert" className="text-sm text-red-700">
          Couldn't load your activity. Try again later.
        </p>
      ) : list.length === 0 ? (
        <p className="rounded-3xl border border-line bg-surface p-6 text-center text-sm text-muted">
          Nothing here yet.
        </p>
      ) : (
        <div className="space-y-3">
          {list.map((issue) => (
            <IssueCard key={issue.id} issue={issue} onConfirm={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyReportsPage;
