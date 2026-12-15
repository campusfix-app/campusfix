import { Clock } from "lucide-react";

function OverdueBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
      <Clock size={14} aria-hidden="true" />
      SLA Overdue
    </span>
  );
}

export default OverdueBadge;
