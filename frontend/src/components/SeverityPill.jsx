/* Create src/components/SeverityPill.jsx:
Takes severity (LOW, MEDIUM, HIGH) and renders a rounded pill:
HIGH → urgent red/rose tint (bg-rose-100 text-rose-700 font-semibold) — "High"
MEDIUM → warm neutral/amber tint (bg-stone-100 text-stone-700) — "Medium"
LOW → soft gray tint (bg-stone-100 text-stone-500) — "Low"*/

function SeverityPill({ severity }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
        severity === "HIGH"
          ? "bg-rose-100 text-rose-700 font-semibold"
          : severity === "MEDIUM"
            ? "bg-stone-100 text-stone-700"
            : severity === "LOW"
              ? "bg-stone-100 text-stone-500"
              : ""
      }`}
    >
      {severity === "HIGH"
        ? "High"
        : severity === "MEDIUM"
          ? "Medium"
          : severity === "LOW"
            ? "Low"
            : ""}
    </span>
  );
}
export default SeverityPill;
