import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  MapPin,
  TriangleAlert,
  Camera,
} from "lucide-react";
import { getBuildings } from "../api/buildingsApi";
import { checkDuplicates, confirmIssue, createIssue } from "../api/issuesApi";

const ISSUE_TYPES = [
  ["ELECTRICAL", "Electrical"],
  ["PLUMBING", "Plumbing"],
  ["NETWORK", "Network"],
  ["EQUIPMENT", "Equipment"],
  ["FURNITURE", "Furniture"],
  ["OTHER", "Other"],
];
const AREAS = [
  ["LAB", "Lab"],
  ["LIBRARY", "Library"],
  ["CLASS", "Class"],
  ["OTHER", "Other"],
];
const SEVERITIES = [
  ["LOW", "Low"],
  ["MEDIUM", "Medium"],
  ["HIGH", "High"],
];

const field =
  "min-h-[44px] w-full rounded-2xl border border-line bg-bg px-4 text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/20";

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition ${
        active ? "bg-ink text-white" : "bg-chip text-ink hover:brightness-95"
      }`}
    >
      {children}
    </button>
  );
}

function ReportIssuePage() {
  const navigate = useNavigate();
  const [buildings, setBuildings] = useState([]);

  const [form, setForm] = useState({
    buildingId: "",
    room: "",
    issueType: "",
    areaType: "",
    severity: "LOW",
    title: "",
    description: "",
  });
  const [duplicates, setDuplicates] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState(null);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    getBuildings().then(setBuildings);
  }, []);

  // Duplicate check: only when building + room + type are filled (300 ms debounce)
  const ready = Boolean(form.buildingId && form.room.trim() && form.issueType);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const id = setTimeout(() => {
      checkDuplicates({
        buildingId: Number(form.buildingId),
        room: form.room,
        issueType: form.issueType,
      })
        .then((d) => !cancelled && setDuplicates(d))
        .catch(() => !cancelled && setDuplicates([]));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [ready, form.buildingId, form.room, form.issueType]);

  const match = ready ? duplicates[0] : undefined;

  const valid =
    form.buildingId &&
    form.room.trim() &&
    form.issueType &&
    form.areaType &&
    form.title.trim() &&
    form.description.trim();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await createIssue({
        ...form,
        buildingId: Number(form.buildingId),
        photoUrl: null,
      });
      navigate("/");
    } catch {
      setError(
        "Couldn't submit your report. Check your connection and try again.",
      );
      setSubmitting(false);
    }
  }

  async function addVoice() {
    try {
      await confirmIssue(match.id);
      navigate("/");
    } catch {
      setError("Couldn't add your report. Try again.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Feed
        </Link>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-ink">
          Report an issue
        </h1>
        <p className="mt-1 text-base text-muted">
          Tell the facilities team what needs fixing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Location */}
        <section className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <MapPin size={18} aria-hidden="true" />
            Location
          </h2>
          <div className="mt-3 grid grid-cols-[1fr_8rem] gap-3">
            <label className="block text-sm font-semibold text-ink">
              Building
              <select
                value={form.buildingId}
                onChange={(e) => set("buildingId", e.target.value)}
                className={`${field} mt-1`}
              >
                <option value="">Select…</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold text-ink">
              Room
              <input
                value={form.room}
                onChange={(e) => set("room", e.target.value)}
                placeholder="B204"
                maxLength={20}
                className={`${field} mt-1`}
              />
            </label>
          </div>

          {match && (
            <div
              role="status"
              className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-900"
            >
              <p className="flex items-center gap-2 font-bold">
                <TriangleAlert size={16} aria-hidden="true" />
                Already reported here
              </p>
              <p className="mt-1 text-sm">
                {match.title ?? match.description} · {match.reportCount}{" "}
                {match.reportCount === 1 ? "report" : "reports"}
              </p>
              <button
                type="button"
                onClick={addVoice}
                className="mt-2 inline-flex min-h-[36px] items-center gap-2 text-sm font-bold hover:underline"
              >
                Add your voice instead?{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        {/* Issue details */}
        <section className="rounded-3xl border border-line bg-surface p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <ClipboardList size={18} aria-hidden="true" />
            Issue details
          </h2>

          <p className="mt-3 text-sm font-semibold text-ink">Issue type</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ISSUE_TYPES.map(([value, label]) => (
              <Chip
                key={value}
                active={form.issueType === value}
                onClick={() => set("issueType", value)}
              >
                {label}
              </Chip>
            ))}
          </div>

          <p className="mt-4 text-sm font-semibold text-ink">Area</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AREAS.map(([value, label]) => (
              <Chip
                key={value}
                active={form.areaType === value}
                onClick={() => set("areaType", value)}
              >
                {label}
              </Chip>
            ))}
          </div>

          <p className="mt-4 text-sm font-semibold text-ink">Severity</p>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-2xl bg-chip p-1">
            {SEVERITIES.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => set("severity", value)}
                aria-pressed={form.severity === value}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition ${
                  form.severity === value
                    ? "border border-line bg-surface text-ink shadow-sm"
                    : "text-ink/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="mt-4 block text-sm font-semibold text-ink">
            Title
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Projector won't turn on"
              maxLength={80}
              className={`${field} mt-1`}
            />
          </label>

          <label className="mt-4 block text-sm font-semibold text-ink">
            Description
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="What's broken? Include any details that could help the team find or fix it."
              rows={4}
              className={`${field} mt-1 py-3`}
            />
          </label>
          <div className="mt-4">
            <label
              htmlFor="photo"
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 p-4"
            >
              <Camera size={18} />
              <span className="text-sm font-medium">
                {photo ? photo.name : "Add Photo"}
              </span>
              <span className="ml-auto text-xs text-gray-500">Optional</span>
            </label>

            <input
              id="photo"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            />
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="rounded-2xl bg-red-50 p-3 text-sm font-medium text-red-800"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!valid || submitting}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit report"}
          {!submitting && <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </form>
    </div>
  );
}

export default ReportIssuePage;
