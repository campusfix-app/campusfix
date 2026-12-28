import { useEffect, useState } from "react";
import { Check, Copy, KeyRound, ShieldAlert } from "lucide-react";
import { resetStudentPassword } from "../api/authApi";

function StudentPasswordReset() {
  const [usernameInput, setUsernameInput] = useState("");
  const [confirmingFor, setConfirmingFor] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { username, temporaryPassword }
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      setResult(null);
    };
  }, []);

  function normalizeUsername(raw) {
    return raw.trim().replace(/^@+/, "");
  }

  function handleRequestConfirm(e) {
    e.preventDefault();
    if (submitting) return;

    const clean = normalizeUsername(usernameInput);
    if (clean.length < 3 || clean.length > 100) {
      setError("Username must be between 3 and 100 characters.");
      return;
    }
    if (!/^[A-Za-z0-9_]+$/.test(clean)) {
      setError("Username can only contain letters, numbers, and underscores.");
      return;
    }

    setError("");
    setConfirmingFor(clean);
  }

  async function handleConfirmReset() {
    if (!confirmingFor || submitting) return;

    try {
      setSubmitting(true);
      setError("");
      const data = await resetStudentPassword({ username: confirmingFor });
      setResult({
        username: data.username,
        temporaryPassword: data.temporaryPassword,
      });
      setConfirmingFor("");
      setUsernameInput("");
      setCopied(false);
    } catch (err) {
      if (err.status === 404) {
        setError("No student with that username");
      } else if (err.status === 403) {
        setError("You don't have permission");
      } else {
        setError(err.message || "Could not reset student password.");
      }
      setConfirmingFor("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!result?.temporaryPassword) return;
    const text = result.temporaryPassword;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handleDone() {
    setResult(null);
    setCopied(false);
    setError("");
  }

  return (
    <section className="mt-8 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-chip text-ink">
          <KeyRound size={18} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-ink">
            Reset a student&apos;s password
          </h2>
          <p className="text-xs text-muted">
            Issue a one-time temporary password for a student who forgot theirs.
          </p>
        </div>
      </div>

      {result ? (
        <div className="space-y-4 rounded-2xl border border-line bg-bg p-4 sm:p-5">
          <div className="flex items-start gap-2.5 text-sm font-semibold text-ink">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              Shown only once. Tell it only to this student. They must change it
              when they log in.
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Student
            </p>
            <p className="text-base font-bold text-ink">@{result.username}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Temporary password
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex-1 overflow-x-auto rounded-xl border border-line bg-surface px-4 py-3 font-mono text-xl font-bold tracking-wider text-ink select-all">
                {result.temporaryPassword}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {copied ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDone}
            className="min-h-[44px] w-full rounded-full bg-accent px-5 text-sm font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
          >
            Done
          </button>
        </div>
      ) : confirmingFor ? (
        <div className="space-y-4 rounded-2xl border border-line bg-bg p-4">
          <p className="text-sm font-semibold text-ink">
            Reset password for @{confirmingFor}? Their current password will
            stop working.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmingFor("")}
              className="min-h-[44px] flex-1 rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink transition hover:bg-chip disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmReset}
              className="min-h-[44px] flex-1 rounded-full bg-accent px-5 text-sm font-bold text-ink transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60"
            >
              {submitting ? "Resetting..." : "Confirm reset"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleRequestConfirm} className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="reset-student-username"
                className="block text-sm font-semibold text-ink"
              >
                Student username
              </label>
              <input
                id="reset-student-username"
                type="text"
                autoComplete="off"
                value={usernameInput}
                onChange={(e) => {
                  setUsernameInput(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. eyosiyas"
                className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-3.5 text-base text-ink outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-accent/50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] shrink-0 rounded-full bg-accent px-6 text-sm font-bold text-ink transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-60"
            >
              Reset password
            </button>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

export default StudentPasswordReset;
