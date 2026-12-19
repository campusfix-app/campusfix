import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound } from "lucide-react";
import { forgotPassword } from "../api/authApi";

function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sentMessage, setSentMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (trimmed.length < 3) {
      setError("Enter your username or staff email (at least 3 characters).");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const res = await forgotPassword({ identifier: trimmed });
      setSentMessage(
        res?.message ||
          "If an account matches that identifier, reset instructions have been sent.",
      );
    } catch (err) {
      setError(err.message || "Could not request password reset.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-5">
      <div>
        <Link
          to="/login"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to login
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink">
          Forgot password
        </h1>
        <p className="mt-1 text-sm text-muted">
          Enter your student username or staff email to get a reset token.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm"
      >
        <label className="block space-y-2 text-sm font-semibold text-ink">
          <span>Username or email</span>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. eyosiyas or admin@campusfix.edu"
            className="min-h-[44px] w-full rounded-xl border border-line bg-white px-3 text-base outline-none transition focus:border-ink/50 focus:ring-2 focus:ring-lime/50"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        {sentMessage && (
          <div
            role="status"
            className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            <p className="font-medium">{sentMessage}</p>
            <Link
              to="/reset-password"
              state={{ isStaff: identifier.includes("@") }}
              className="inline-flex items-center gap-1.5 font-bold underline underline-offset-4"
            >
              <KeyRound size={15} aria-hidden="true" />
              Enter reset token →
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] w-full rounded-xl bg-[#C8F135] px-4 py-3 font-bold text-ink transition hover:brightness-95 disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Request reset token"}
        </button>
      </form>

      <p className="text-center text-sm text-muted">
        Already have a token?{" "}
        <Link
          to="/reset-password"
          className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
        >
          Reset password
        </Link>
      </p>
    </section>
  );
}

export default ForgotPasswordPage;
