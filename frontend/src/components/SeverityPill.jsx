const styles = {
  LOW: { label: "Low", dot: "bg-stone-400" },
  MEDIUM: { label: "Medium", dot: "bg-amber-500" },
  HIGH: { label: "High", dot: "bg-red-500" },
};

function SeverityPill({ severity }) {
  const s = styles[severity] ?? { label: severity, dot: "bg-stone-400" };

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-sm font-semibold text-stone-800">
      <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export default SeverityPill;
