import {
  Armchair,
  Droplets,
  Lightbulb,
  Monitor,
  Plus,
  Wifi,
  Wrench,
} from "lucide-react";
import OverdueBadge from "./OverdueBadge";
import SeverityPill from "./SeverityPill";
import StatusBadge from "./StatusBadge";

// Keys are the contract's issueType values
const ICONS = {
  ELECTRICAL: Lightbulb,
  PLUMBING: Droplets,
  NETWORK: Wifi,
  EQUIPMENT: Monitor,
  FURNITURE: Armchair,
  OTHER: Wrench,
};

function IssueCard({ issue, onConfirm }) {
  // wrench is the default icon if the issueType is unknown but when the issueType is known, use the corresponding icon
  const Icon = ICONS[issue.issueType] ?? Wrench;
  // isResolved is true if the issue's status is "RESOLVED"
  const isResolved = issue.status === "RESOLVED";
  // showOverdue is true if the issue has been escalated and is not resolved
  const showOverdue = issue.escalated && !isResolved;
  const disabled = issue.hasReported || isResolved;
  const reports = issue.reportCount;

  return (
    <article className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-chip text-ink">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-muted">
            {issue.room} · {issue.buildingName}
          </p>
          <h3 className="text-lg font-bold leading-snug text-ink">
            {issue.title ?? issue.description}
          </h3>
        </div>
      </div>

      {/* Only show the description separately when there is a real title */}
      {issue.title && (
        <p className="mt-3 line-clamp-2 text-sm text-muted">
          {issue.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <SeverityPill severity={issue.severity} />
        <StatusBadge status={issue.status} />
        {showOverdue && <OverdueBadge />}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-muted">
          {reports} {reports === 1 ? "report" : "reports"}
        </span>

        <button
          type="button"
          onClick={onConfirm}
          disabled={disabled}
          className={`inline-flex min-h-[44px] min-w-[9rem] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition ${
            disabled
              ? "cursor-not-allowed bg-chip text-muted"
              : "bg-accent text-ink hover:brightness-95"
          }`}
        >
          {!disabled && <Plus size={16} aria-hidden="true" />}
          {issue.hasReported ? "Reported ✓" : "Me too"}
        </button>
      </div>
    </article>
  );
}

export default IssueCard;
