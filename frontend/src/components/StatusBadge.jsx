const styles = {
  PENDING: { label: "Pending", classes: "bg-amber-100 text-amber-800" },
  IN_PROGRESS: { label: "In Progress", classes: "bg-blue-100 text-blue-800" },
  RESOLVED: { label: "Resolved", classes: "bg-emerald-100 text-emerald-800" },
};

function StatusBadge({ status }) {
  const s = styles[status] ?? {
    label: status,
    classes: "bg-stone-100 text-stone-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${s.classes}`}
    >
      {s.label}
    </span>
  );
}

export default StatusBadge;
