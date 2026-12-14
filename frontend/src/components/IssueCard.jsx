import SeverityPill from "../components/SeverityPill";
import StatusBadge from "../components/StatusBadge";
import { Clock } from "lucide-react";
import {
  Wrench,
  Lightbulb,
  Droplets,
  Wifi,
  Monitor,
  AlertCircle,
} from "lucide-react";
function IssueTypeIcon({ type }) {
  const icons = {
    PLUMBING: Droplets,
    ELECTRICAL: Lightbulb,
    INTERNET: Wifi,
    EQUIPMENT: Monitor,
    MAINTENANCE: Wrench,
  };

  const Icon = icons[type] || AlertCircle;

  return <Icon size={18} className="text-stone-600" />;
}
function IssueCard({ issue, hasReported }) {
  return (
    <div className="IssueCard bg-white rounded-2xl p-4 border border-black/5 shadow-sm">
      <div className="flex items-start space-x-2">
        <div className="w-8 h-8 bg-stone-100 rounded-lg flex items-center justify-center shrink-0">
          <IssueTypeIcon type={issue.type} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm text-gray-600">
            {issue.room} · {issue.buildingName}
          </div>

          <h3 className="font-bold text-gray-900">
            {issue.title ?? issue.description}
          </h3>
        </div>
      </div>
      <div className="text-sm text-gray-600 line-clamp-2">
        {issue.description}
      </div>

      <div className="flex space-x-2">
        <SeverityPill severity={issue.severity} />
        <StatusBadge status={issue.status} />
        {issue.escalated && (
          <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium bg-rose-100 text-rose-700 font-semibold">
            <Clock className="w-4 h-4 mr-1" />
            SLA Overdue
          </span>
        )}
      </div>
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-600">{issue.reports} reports</div>
        <button
          className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-medium ${
            hasReported
              ? "bg-gray-100 text-gray-500 cursor-not-allowed"
              : issue.status === "RESOLVED"
                ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                : "bg-lime-500 text-white hover:bg-lime-600"
          }`}
          disabled={hasReported || issue.status === "RESOLVED"}
        >
          {hasReported ? "Reported ✓" : "Me too"}
        </button>
      </div>
    </div>
  );
}
export default IssueCard;
