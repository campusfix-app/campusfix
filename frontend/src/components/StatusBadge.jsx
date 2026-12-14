/**
 * @param {string} status
 */

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
        status === "PENDING"
          ? "bg-amber-100 text-amber-800"
          : status === "IN_PROGRESS"
            ? "bg-blue-100 text-blue-800"
            : status === "RESOLVED"
              ? "bg-emerald-100 text-emerald-800"
              : ""
      }`}
    >
      {status === "PENDING"
        ? "Pending"
        : status === "IN_PROGRESS"
          ? "In Progress"
          : status === "RESOLVED"
            ? "Resolved"
            : ""}
    </span>
  );
}
export default StatusBadge;
