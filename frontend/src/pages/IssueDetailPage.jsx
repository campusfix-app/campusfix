import { useEffect, useState } from "react";
import { ArrowLeft, Info, Plus, Trash2 } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  confirmIssue,
  deleteIssueAsAdmin,
  getAdminIssueById,
  getIssueById,
} from "../api/issuesApi";
import IssuePhoto from "../components/IssuePhoto";
import OverdueBadge from "../components/OverdueBadge";
import SeverityPill from "../components/SeverityPill";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { timeAgo } from "../utils/timeAgo";

function IssueDetailPage() {
  const { id } = useParams();
  const [loadedIssue, setLoadedIssue] = useState({
    id: null,
    attempt: -1,
    issue: null,
    notFound: false,
    failed: false,
  });
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const loading = loadedIssue.id !== id || loadedIssue.attempt !== retryCount;
  const issue = loading ? null : loadedIssue.issue;
  const notFound = !loading && loadedIssue.notFound;
  const loadFailed = !loading && loadedIssue.failed;
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === "ADMIN";
  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";

  useEffect(() => {
    let cancelled = false;
    const fetchIssue = isAdmin ? getAdminIssueById(id) : getIssueById(id);

    fetchIssue
      .then((data) => {
        if (!cancelled) {
          setLoadedIssue({
            id,
            attempt: retryCount,
            issue: data,
            notFound: false,
            failed: false,
          });
        }
      })
      .catch((loadError) => {
        if (cancelled) return;
        if (loadError.status === 401 || loadError.status === 403) {
          navigate("/login", {
            state: { from: location.pathname },
            replace: true,
          });
          return;
        }
        setLoadedIssue({
          id,
          attempt: retryCount,
          issue: null,
          notFound: loadError.status === 404,
          failed: loadError.status !== 404,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id, isAdmin, location.pathname, navigate, retryCount]);

  async function handleConfirm() {
    if (authLoading) return;
    if (!isLoggedIn) {
      navigate("/login", {
        state: { from: location.pathname },
        replace: true,
      });
      return;
    }
    try {
      setError("");
      const updated = await confirmIssue(id);
      setLoadedIssue({
        id,
        issue: { ...issue, ...updated, hasReported: true },
        notFound: false,
      });
    } catch (err) {
      if (err.status === 409) {
        setLoadedIssue({
          id,
          issue: { ...issue, hasReported: true },
          notFound: false,
        });
        return;
      }
      // 👇 new: session expired, send them to log in
      if (err.status === 401 || err.status === 403) {
        navigate("/login", {
          state: { from: location.pathname },
          replace: true,
        });
        return;
      }
      setError(err.message || "Couldn't add your report. Try again.");
    }
  }

  async function handleDelete() {
    if (!isAdmin || deleting) return;
    try {
      setDeleting(true);
      setError("");
      await deleteIssueAsAdmin(id);
      showToast({ type: "success", message: "Issue deleted." });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Couldn't delete this issue. Try again.");
      setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div
        aria-label="Loading issue details"
        className="animate-pulse rounded-3xl border border-line bg-surface p-6"
      >
        <div className="h-5 w-28 rounded bg-line" />
        <div className="mt-8 h-4 w-2/5 rounded bg-line" />
        <div className="mt-3 h-7 w-4/5 rounded bg-line" />
        <div className="mt-6 space-y-2">
          <div className="h-3 w-full rounded bg-line" />
          <div className="h-3 w-full rounded bg-line" />
          <div className="h-3 w-3/4 rounded bg-line" />
        </div>
        <div className="mt-6 h-9 w-2/3 rounded-full bg-line" />
      </div>
    );
  }

  if (loadFailed) {
    return (
      <section className="rounded-3xl border border-line bg-surface p-8 text-center">
        <h1 className="text-2xl font-bold text-ink">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted">
          We couldn&apos;t load this issue. Please try again.
        </p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </section>
    );
  }

  if (notFound || !issue) {
    return (
      <section className="rounded-3xl border border-line bg-surface p-8 text-center">
        <h1 className="text-2xl font-bold text-ink">Issue not found</h1>
        <p className="mt-2 text-sm text-muted">
          This issue may have been removed or the link may be incorrect.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-white"
        >
          Back to Feed
        </Link>
      </section>
    );
  }

  const isResolved = issue.status === "RESOLVED";

  const disabled = issue.hasReported || isResolved;
  const buttonLabel = isResolved
    ? "Resolved"
    : issue.hasReported
      ? "Reported ✓"
      : "Me too";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Feed
        </Link>
      </div>

      <article className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
        <p className="text-sm font-semibold text-muted">
          {issue.room} · {issue.buildingName} · {timeAgo(issue.createdAt)}
        </p>

        {isAdmin && issue.reporterUsername && (
          <p className="mt-1 text-xs font-medium text-muted">
            Reported by{" "}
            {[issue.reporterFirstName, issue.reporterLastName]
              .filter(Boolean)
              .join(" ") || issue.reporterUsername}{" "}
            (@{issue.reporterUsername})
          </p>
        )}

        <h1 className="mt-2 text-2xl font-bold leading-tight text-ink">
          {issue.title ?? issue.description}
        </h1>

        {issue.photoUrl && (
          <div className="mt-4">
            <IssuePhoto
              src={issue.photoUrl}
              alt={`Photo of ${issue.title ?? "issue"}`}
            />
          </div>
        )}

        {issue.title && (
          <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-ink/80">
            {issue.description}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <SeverityPill severity={issue.severity} />
          <StatusBadge status={issue.status} />
          {issue.escalated && !isResolved && <OverdueBadge />}
        </div>

        {issue.statusNote && (
          <aside className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-900">
            <p className="flex items-center gap-2 font-bold">
              <Info size={17} aria-hidden="true" />
              Staff update
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
              {issue.statusNote}
            </p>
          </aside>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <span className="text-sm font-semibold text-muted">
            {issue.reportCount} {issue.reportCount === 1 ? "report" : "reports"}
          </span>
          {!isStaff && (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={disabled}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 text-base font-bold transition ${
                disabled
                  ? "cursor-not-allowed bg-chip text-muted"
                  : "bg-accent text-ink hover:brightness-95"
              }`}
            >
              {!disabled && <Plus size={18} aria-hidden="true" />}
              {buttonLabel}
            </button>
          )}
          {isAdmin && !confirmingDelete && (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <Trash2 size={15} aria-hidden="true" />
              Delete issue
            </button>
          )}
          {isAdmin && confirmingDelete && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmingDelete(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-chip"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </article>
    </div>
  );
}

export default IssueDetailPage;
