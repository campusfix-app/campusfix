import {
  Armchair,
  Droplets,
  Lightbulb,
  Monitor,
  Plus,
  Wifi,
  Wrench,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import OverdueBadge from "./OverdueBadge";
import SeverityPill from "./SeverityPill";
import StatusBadge from "./StatusBadge";
import { getIssueText } from "../utils/issueText";
import { timeAgo } from "../utils/timeAgo";
import { useAuth } from "../context/AuthContext";

const ICONS = {
  ELECTRICAL: Lightbulb,
  PLUMBING: Droplets,
  NETWORK: Wifi,
  EQUIPMENT: Monitor,
  FURNITURE: Armchair,
  OTHER: Wrench,
};

function IssueCard({ issue, onConfirm }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  const Icon = ICONS[issue.issueType] ?? Wrench;
  const { title, body } = getIssueText(issue);
  const isResolved = issue.status === "RESOLVED";
  const showOverdue = issue.escalated && !isResolved;
  const disabled = issue.hasReported || isResolved;
  const count = issue.reportCount ?? 1;
  const buttonLabel = isResolved
    ? "Resolved"
    : issue.hasReported
      ? "Reported ✓"
      : "Me too";
  // Open the issue details page if the user clicks anywhere on the card except the "Me too" button. Staff/admin users are sent to the staff dashboard instead of the public issue details page.
  function openDetails() {
    if (isStaff) {
      navigate("/staff", { state: { selectedId: issue.id } });
      return;
    }
    navigate(`/issues/${issue.id}`);
  }

  function handleCardKeyDown(event) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetails();
    }
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`View issue: ${title || issue.issueType}`}
      onClick={openDetails}
      onKeyDown={handleCardKeyDown}
      className="cursor-pointer rounded-3xl border border-line bg-surface p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ink/30"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-chip text-ink">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-muted">
            {issue.room} · {issue.buildingName} · {timeAgo(issue.createdAt)}
          </p>
          <h3 className="text-lg font-bold leading-snug text-ink">
            {title || issue.issueType}
          </h3>
        </div>
      </div>

      {body && (
        <p className="mt-3 line-clamp-2 text-sm font-normal text-muted">
          {body}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <SeverityPill severity={issue.severity} />
        <StatusBadge status={issue.status} />
        {showOverdue && <OverdueBadge />}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium text-muted">
          {count} {count === 1 ? "report" : "reports"}
        </span>
        {!isStaff && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onConfirm?.();
            }}
            onKeyDown={(event) => event.stopPropagation()}
            disabled={disabled}
            className={`inline-flex min-h-[44px] min-w-[7.5rem] sm:min-w-[9rem] items-center justify-center gap-2 rounded-full px-5 sm:px-6 text-sm font-semibold transition ${
              disabled
                ? "cursor-not-allowed bg-chip text-muted"
                : "bg-accent text-ink hover:brightness-95"
            }`}
          >
            {!disabled && <Plus size={16} aria-hidden="true" />}
            {buttonLabel}
          </button>
        )}
      </div>
    </article>
  );
}

export default IssueCard;
