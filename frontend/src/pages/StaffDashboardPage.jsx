import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Trash2,
  Users,
  Wrench,
  X,
} from "lucide-react";
import {
  deleteIssueAsAdmin,
  getAdminIssues,
  getDeletedIssues,
  getIssues,
  updateIssueAsAdmin,
} from "../api/issuesApi";
import StaffUsersPanel from "../components/StaffUsersPanel";
import StudentPasswordReset from "../components/StudentPasswordReset";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { timeAgo } from "../utils/timeAgo";
import { getIssueText } from "../utils/issueText";

function StatusColumn({
  title,
  items,
  icon: Icon,
  color,
  selectedId,
  onSelect,
}) {
  return (
    <div className="min-w-0">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon size={19} className={color} />
          <h2 className="font-bold text-ink">{title}</h2>
        </div>

        <span className="rounded-full bg-chip px-3 py-1 text-sm font-semibold text-ink">
          {items.length}
        </span>
      </div>

      <div className="space-y-3">
        {items.map((issue) => {
          const text = getIssueText(issue);
          const count = issue.reportCount ?? 1;
          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => onSelect(issue)}
              className={`w-full rounded-2xl border p-4 text-left transition hover:border-accent hover:shadow-md ${
                selectedId === issue.id
                  ? "border-accent bg-accent/15"
                  : "border-line bg-surface"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs text-muted">#{issue.id}</span>
                <span className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-medium text-ink">
                  {issue.severity}
                </span>
              </div>

              <h3 className="font-bold leading-snug text-ink">
                {text.title || issue.issueType}
              </h3>

              {text.body && (
                <p className="mt-1 line-clamp-2 text-sm font-normal text-muted">
                  {text.body}
                </p>
              )}

              <p className="mt-2 text-xs text-muted">
                {issue.room} · {issue.buildingName}
              </p>

              <p className="mt-2 text-xs text-muted">
                {count} {count === 1 ? "report" : "reports"} · Updated{" "}
                {timeAgo(issue.updatedAt ?? issue.createdAt)}
              </p>
            </button>
          );
        })}

        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted">
            No issues here.
          </p>
        )}
      </div>
    </div>
  );
}

function StaffDashboardPage() {
  const location = useLocation();
  const initialSelectedId = location.state?.selectedId ?? null;
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("issues"); // "issues" | "deleted" | "users"
  const [issues, setIssues] = useState([]);
  const [deletedIssues, setDeletedIssues] = useState([]);
  const [deletedLoading, setDeletedLoading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const [severity, setSeverity] = useState("LOW");
  const [status, setStatus] = useState("PENDING");
  const [statusNote, setStatusNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const panelRef = useRef(null);

  function applyIssues(issueList, targetId) {
    setIssues(issueList);
    if (!targetId) return;
    const found = issueList.find((i) => i.id === targetId);
    if (found) {
      setSelectedIssue(found);
      setSeverity(found.severity);
      setStatus(found.status);
      setStatusNote(found.statusNote ?? "");
    }
  }

  async function loadIssues() {
    try {
      setLoading(true);
      setError("");
      const data = isAdmin ? await getAdminIssues() : await getIssues();
      applyIssues(data.content ?? data, selectedIssue?.id ?? initialSelectedId);
    } catch (err) {
      setError(err.message || "Failed to load issues.");
    } finally {
      setLoading(false);
    }
  }

  async function loadDeletedIssues() {
    if (!isAdmin) return;
    try {
      setDeletedLoading(true);
      setError("");
      const data = await getDeletedIssues();
      setDeletedIssues(Array.isArray(data) ? data : (data?.content ?? []));
    } catch (err) {
      setError(err.message || "Failed to load deleted issues.");
    } finally {
      setDeletedLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    const fetchAll = isAdmin ? getAdminIssues() : getIssues();

    fetchAll
      .then((data) => {
        if (!cancelled) applyIssues(data.content ?? data, initialSelectedId);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load issues.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // On phones/tablets the panel is below the board, so scroll down to it
  useEffect(() => {
    if (!selectedIssue?.id) return;
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedIssue?.id]);
  function selectIssue(issue) {
    setSelectedIssue(issue);
    setSeverity(issue.severity);
    setStatus(issue.status);
    setStatusNote(issue.statusNote ?? "");
    setConfirmingDelete(false);
    setSavedMessage("");
    setError("");
  }

  // Any edit clears the "Issue updated." message
  function change(setter) {
    return (e) => {
      setter(e.target.value);
      setSavedMessage("");
    };
  }

  // True only when the form differs from what is saved on the issue
  const dirty =
    !!selectedIssue &&
    (severity !== selectedIssue.severity ||
      status !== selectedIssue.status ||
      statusNote !== (selectedIssue.statusNote ?? ""));

  async function savePatch(nextStatus, nextSeverity, nextNote, successText) {
    if (!selectedIssue || saving) return;

    try {
      setSaving(true);
      setError("");
      setSavedMessage("");

      const updated = await updateIssueAsAdmin(selectedIssue.id, {
        status: nextStatus,
        severity: nextSeverity,
        statusNote: nextNote,
      });

      const updatedIssue = {
        ...selectedIssue,
        ...(updated ?? {}),
        status: nextStatus,
        severity: nextSeverity,
        statusNote: nextNote,
        updatedAt: updated?.updatedAt ?? new Date().toISOString(),
      };

      setIssues((prev) =>
        prev.map((i) => (i.id === selectedIssue.id ? updatedIssue : i)),
      );
      setSelectedIssue(updatedIssue);
      setStatus(nextStatus);
      setSeverity(nextSeverity);
      setStatusNote(nextNote);
      setSavedMessage(successText);
      showToast({ type: "success", message: successText });
    } catch (err) {
      const msg = err.message || "Failed to update issue.";
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate() {
    if (!selectedIssue || !dirty || saving) return; // blocks repeat requests
    await savePatch(status, severity, statusNote, "Issue updated.");
  }

  async function handleQuickStatus(nextStatus) {
    if (!selectedIssue || saving) return;
    const label =
      nextStatus === "IN_PROGRESS"
        ? "Marked as In Progress."
        : "Marked as Resolved.";
    await savePatch(nextStatus, severity, statusNote, label);
  }

  async function handleDeleteSelected() {
    if (!isAdmin || !selectedIssue || deleting) return;
    try {
      setDeleting(true);
      setError("");
      await deleteIssueAsAdmin(selectedIssue.id);
      setIssues((prev) => prev.filter((i) => i.id !== selectedIssue.id));
      setSelectedIssue(null);
      setConfirmingDelete(false);
      showToast({ type: "success", message: "Issue deleted." });
    } catch (err) {
      const msg = err.message || "Failed to delete issue.";
      setError(msg);
      showToast({ type: "error", message: msg });
    } finally {
      setDeleting(false);
    }
  }

  const pending = issues.filter((i) => i.status === "PENDING");
  const inProgress = issues.filter((i) => i.status === "IN_PROGRESS");
  const resolved = issues.filter((i) => i.status === "RESOLVED");

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted">
        <RefreshCw className="animate-spin" />
        <span className="ml-2">Loading issues...</span>
      </div>
    );
  }

  const selectedText = selectedIssue ? getIssueText(selectedIssue) : null;
  const selectedCount = selectedIssue?.reportCount ?? 1;

  return (
    <div className="min-h-screen bg-bg py-2 sm:p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Wrench className="text-ink" size={18} />
            <span className="text-xs font-bold tracking-wider text-muted">
              CAMPUSFIX · STAFF
            </span>
          </div>
          <h1 className="text-3xl font-bold text-ink">
            {activeTab === "issues"
              ? "Issue Management"
              : activeTab === "deleted"
                ? "Deleted Issues"
                : "User Management"}
          </h1>
          <p className="mt-1 text-muted">
            {activeTab === "issues"
              ? "Review and manage campus issues."
              : activeTab === "deleted"
                ? "Read-only archive of soft-deleted issues."
                : "View registered students and ban or unban accounts."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-line bg-surface p-1">
            <button
              type="button"
              onClick={() => setActiveTab("issues")}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                activeTab === "issues"
                  ? "bg-ink text-white"
                  : "text-ink/80 hover:bg-chip"
              }`}
            >
              <Wrench size={15} aria-hidden="true" />
              Issues
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab("deleted");
                  loadDeletedIssues();
                }}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                  activeTab === "deleted"
                    ? "bg-ink text-white"
                    : "text-ink/80 hover:bg-chip"
                }`}
              >
                <Trash2 size={15} aria-hidden="true" />
                Deleted
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("users")}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                activeTab === "users"
                  ? "bg-ink text-white"
                  : "text-ink/80 hover:bg-chip"
              }`}
            >
              <Users size={15} aria-hidden="true" />
              Users
            </button>
          </div>

          {activeTab === "issues" && (
            <button
              type="button"
              onClick={loadIssues}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-chip"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          )}
          {activeTab === "deleted" && isAdmin && (
            <button
              type="button"
              onClick={loadDeletedIssues}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-chip"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {activeTab === "users" ? (
        <StaffUsersPanel />
      ) : activeTab === "deleted" && isAdmin ? (
        <section className="space-y-4">
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          {deletedLoading ? (
            <div className="flex min-h-48 items-center justify-center text-muted">
              <RefreshCw className="animate-spin" />
              <span className="ml-2">Loading deleted issues...</span>
            </div>
          ) : deletedIssues.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              No deleted issues.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {deletedIssues.map((item) => {
                const reporterName =
                  [item.reporterFirstName, item.reporterLastName]
                    .filter(Boolean)
                    .join(" ") || item.reporterUsername;
                const deleterName =
                  [item.deletedByFirstName, item.deletedByLastName]
                    .filter(Boolean)
                    .join(" ") || item.deletedByEmail;
                return (
                  <article
                    key={item.id}
                    className="rounded-3xl border border-line bg-surface p-5 shadow-sm"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted">
                        ISSUE #{item.id}
                      </span>
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                        Deleted {timeAgo(item.deletedAt)}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-ink">
                      {item.title || item.issueType}
                    </h3>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted">
                        {item.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted">
                      {item.room} · {item.buildingName} · {item.status}
                    </p>
                    <div className="mt-3 space-y-1 border-t border-line pt-3 text-xs text-muted">
                      <p>
                        <span className="font-semibold text-ink">Reporter:</span>{" "}
                        {reporterName}
                        {item.reporterUsername ? ` (@${item.reporterUsername})` : ""}
                      </p>
                      <p>
                        <span className="font-semibold text-ink">Deleted by:</span>{" "}
                        {deleterName || "Unknown"}
                        {item.deletedByEmail ? ` (${item.deletedByEmail})` : ""}
                      </p>
                      <p>
                        <span className="font-semibold text-ink">Deleted at:</span>{" "}
                        {item.deletedAt
                          ? new Date(item.deletedAt).toLocaleString()
                          : "—"}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {error && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Issue board */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <StatusColumn
              title="Pending"
              items={pending}
              icon={AlertCircle}
              color="text-amber-500"
              selectedId={selectedIssue?.id}
              onSelect={selectIssue}
            />
            <StatusColumn
              title="In Progress"
              items={inProgress}
              icon={Clock}
              color="text-blue-500"
              selectedId={selectedIssue?.id}
              onSelect={selectIssue}
            />
            <StatusColumn
              title="Resolved"
              items={resolved}
              icon={CheckCircle2}
              color="text-emerald-600"
              selectedId={selectedIssue?.id}
              onSelect={selectIssue}
            />
          </div>
        </div>

        {/* Review panel */}
        <div ref={panelRef} className="min-w-0 scroll-mt-4">
          {selectedIssue ? (
            <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-ink">Review Issue</h2>
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="rounded-full p-2 hover:bg-chip"
                  aria-label="Close review panel"
                >
                  <X size={19} />
                </button>
              </div>

              <p className="mb-1 text-xs font-semibold text-muted">
                ISSUE #{selectedIssue.id}
              </p>
              <h3 className="text-lg font-bold leading-snug text-ink">
                {selectedText.title || selectedIssue.issueType}
              </h3>
              {selectedText.body && (
                <p className="mt-2 whitespace-pre-wrap text-sm font-normal leading-relaxed text-ink/80">
                  {selectedText.body}
                </p>
              )}
              <p className="mt-3 text-sm text-muted">
                {selectedIssue.room} · {selectedIssue.buildingName}
              </p>

              {selectedIssue.photoUrl && (
                <img
                  src={selectedIssue.photoUrl}
                  alt="Reported issue"
                  className="mt-4 max-h-56 w-full rounded-2xl object-cover"
                />
              )}

              <p className="mb-1 mt-3 text-sm text-muted">
                {selectedCount} student{" "}
                {selectedCount === 1 ? "report" : "reports"}
              </p>
              {isAdmin && selectedIssue.reporterUsername && (
                <p className="mb-1 text-xs font-medium text-muted">
                  Reported by{" "}
                  {[
                    selectedIssue.reporterFirstName,
                    selectedIssue.reporterLastName,
                  ]
                    .filter(Boolean)
                    .join(" ") || selectedIssue.reporterUsername}{" "}
                  (@{selectedIssue.reporterUsername})
                </p>
              )}
              <p className="mb-4 text-xs text-muted">
                Reported {timeAgo(selectedIssue.createdAt)} · Updated{" "}
                {timeAgo(selectedIssue.updatedAt ?? selectedIssue.createdAt)}
              </p>

              {/* Quick actions */}
              {selectedIssue.status !== "RESOLVED" && (
                <div className="mb-5 flex flex-wrap gap-2">
                  {selectedIssue.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatus("IN_PROGRESS")}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-4 text-xs font-bold text-blue-800 transition hover:bg-blue-100 disabled:opacity-50"
                    >
                      <Clock size={15} aria-hidden="true" />
                      Start Work
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleQuickStatus("RESOLVED")}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    Mark Resolved
                  </button>
                </div>
              )}

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Severity
                </label>
                <select
                  value={severity}
                  onChange={change(setSeverity)}
                  className="min-h-[44px] w-full rounded-2xl border border-line bg-bg px-3 text-ink"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Issue Status
                </label>
                <select
                  value={status}
                  onChange={change(setStatus)}
                  className="min-h-[44px] w-full rounded-2xl border border-line bg-bg px-3 text-ink"
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Staff Notes
                </label>
                <textarea
                  value={statusNote}
                  onChange={change(setStatusNote)}
                  placeholder="Write an update about this issue..."
                  rows={4}
                  className="w-full resize-none rounded-2xl border border-line bg-bg p-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink/20"
                />
              </div>

              {savedMessage && (
                <p className="mb-3 text-sm font-semibold text-emerald-700">
                  {savedMessage}
                </p>
              )}

              <button
                type="button"
                onClick={handleUpdate}
                disabled={!dirty || saving}
                className="min-h-[44px] w-full rounded-full bg-accent font-bold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Updating..."
                  : dirty
                    ? "Update Issue"
                    : "Up to date ✓"}
              </button>

              {isAdmin && (
                <div className="mt-4 border-t border-line pt-4">
                  {!confirmingDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(true)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                      Delete Issue
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-center text-xs font-medium text-red-700">
                        Soft-delete this issue? It will be hidden from all lists.
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={handleDeleteSelected}
                          className="min-h-[44px] flex-1 rounded-full bg-red-600 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >
                          {deleting ? "Deleting..." : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          disabled={deleting}
                          onClick={() => setConfirmingDelete(false)}
                          className="min-h-[44px] flex-1 rounded-full border border-line bg-surface text-sm font-semibold text-ink hover:bg-chip"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface p-6 text-center">
              <Wrench size={35} className="mb-4 text-muted" />
              <h3 className="font-semibold text-ink">Select an issue</h3>
              <p className="mt-2 text-sm text-muted">
                Choose an issue from the board to review and update it.
              </p>
            </div>
          )}
        </div>
      </div>

          <StudentPasswordReset />
        </>
      )}
    </div>
  );
}

export default StaffDashboardPage;
