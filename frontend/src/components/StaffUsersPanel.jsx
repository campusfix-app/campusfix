import { useEffect, useMemo, useState } from "react";
import { Ban, RefreshCw, Search, ShieldCheck, UserCheck } from "lucide-react";
import { banUser, getAdminUsers, unbanUser } from "../api/adminUsersApi";
import { useToast } from "../context/ToastContext";

const STATUS_FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Banned", value: "BANNED" },
];

function StaffUsersPanel() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyId, setBusyId] = useState(null);
  const [confirmBanId, setConfirmBanId] = useState(null);

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    getAdminUsers()
      .then((data) => {
        if (!cancelled) setUsers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load users.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggleBan(user) {
    if (busyId) return;
    const isCurrentlyActive = user.isActive !== false;

    try {
      setBusyId(user.id);
      const updated = isCurrentlyActive
        ? await banUser(user.id)
        : await unbanUser(user.id);

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, ...updated } : u)),
      );
      showToast({
        type: "success",
        message: isCurrentlyActive
          ? `@${user.username} has been banned.`
          : `@${user.username} has been unbanned.`,
      });
    } catch (err) {
      showToast({
        type: "error",
        message: err.message || "Could not update user status.",
      });
    } finally {
      setBusyId(null);
      setConfirmBanId(null);
    }
  }

  const visibleUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const active = u.isActive !== false;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && active) ||
        (statusFilter === "BANNED" && !active);

      const fullName = [u.firstName, u.lastName].filter(Boolean).join(" ");
      const matchesQuery =
        !q ||
        fullName.toLowerCase().includes(q) ||
        (u.username ?? "").toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [users, query, statusFilter]);

  const activeCount = users.filter((u) => u.isActive !== false).length;
  const bannedCount = users.length - activeCount;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted">
        <RefreshCw className="animate-spin" size={18} />
        <span className="ml-2 text-sm">Loading users...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Summary & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => {
            const count =
              f.value === "ALL"
                ? users.length
                : f.value === "ACTIVE"
                  ? activeCount
                  : bannedCount;
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-ink text-white"
                    : "border border-line bg-surface text-ink hover:bg-chip"
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-chip sm:text-sm"
        >
          <RefreshCw size={15} />
          Refresh users
        </button>
      </div>

      <div className="relative">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search students by name or @username"
          aria-label="Search users"
          className="min-h-[46px] w-full rounded-full border border-line bg-surface pl-11 pr-4 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/20"
        />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {visibleUsers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-surface p-8 text-center">
          <ShieldCheck size={32} className="mx-auto mb-2 text-muted" />
          <p className="font-semibold text-ink">No matching users</p>
          <p className="mt-1 text-sm text-muted">
            Try clearing your search or switching the filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleUsers.map((u) => {
            const isActive = u.isActive !== false;
            const fullName = [u.firstName, u.lastName]
              .filter(Boolean)
              .join(" ");
            const initial = (
              u.firstName?.[0] ??
              u.username?.[0] ??
              "?"
            ).toUpperCase();

            return (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-surface p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ${
                      isActive
                        ? "bg-accent text-ink"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {initial}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-bold text-ink">
                        {fullName || u.username}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isActive ? "Active" : "Banned"}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted">@{u.username}</p>
                  </div>
                </div>

                {isActive ? (
                  confirmBanId === u.id ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-red-700">
                        Are you sure?
                      </span>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => setConfirmBanId(null)}
                        className="min-h-[36px] rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-chip disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleToggleBan(u)}
                        className="min-h-[36px] rounded-full bg-red-600 px-3 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {busyId === u.id ? "Banning..." : "Yes, ban"}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => setConfirmBanId(u.id)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <Ban size={14} aria-hidden="true" />
                      Ban
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    disabled={busyId === u.id}
                    onClick={() => handleToggleBan(u)}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-xs font-bold text-ink transition hover:brightness-95 disabled:opacity-50"
                  >
                    <UserCheck size={14} aria-hidden="true" />
                    {busyId === u.id ? "Unbanning..." : "Unban"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StaffUsersPanel;
