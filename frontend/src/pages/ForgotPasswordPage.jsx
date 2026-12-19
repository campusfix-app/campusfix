import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Mail, MapPin, Phone } from "lucide-react";
import { CONTACT_INFO } from "../data/contact";

function isValidDetail(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !/todo|\.{3,}|placeholder/i.test(trimmed);
}

function ForgotPasswordPage() {
  const showEmail = isValidDetail(CONTACT_INFO.email);
  const showPhone = isValidDetail(CONTACT_INFO.phone);
  const showLocation = isValidDetail(CONTACT_INFO.location);
  const showHours = isValidDetail(CONTACT_INFO.officeHours);

  const steps = [
    "1. Go to the facilities office or contact them (details below).",
    "2. Tell them your username.",
    "3. They'll give you a temporary password.",
    "4. Log in with it and choose a new password.",
  ];

  return (
    <section className="mx-auto max-w-lg space-y-6">
      <div>
        <Link
          to="/login"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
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
          Student accounts don&apos;t use email, so staff at the facilities office
          will reset your password in person.
        </p>
      </div>

      <div className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
          How to reset your password
        </h2>
        <ol className="space-y-3 text-sm leading-relaxed text-ink">
          {steps.map((step) => (
            <li
              key={step}
              className="rounded-2xl border border-line bg-bg px-4 py-3 font-medium"
            >
              {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="space-y-3 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-ink">
          {isValidDetail(CONTACT_INFO.officeName)
            ? CONTACT_INFO.officeName
            : "Facilities Office"}
        </h2>

        <div className="space-y-2.5 text-sm">
          {showLocation && (
            <div className="flex items-center gap-3 text-ink">
              <MapPin size={17} className="shrink-0 text-muted" aria-hidden="true" />
              <span>{CONTACT_INFO.location}</span>
            </div>
          )}

          {showHours && (
            <div className="flex items-center gap-3 text-ink">
              <Clock size={17} className="shrink-0 text-muted" aria-hidden="true" />
              <span>{CONTACT_INFO.officeHours}</span>
            </div>
          )}

          {showEmail && (
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-2 font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <Mail size={17} className="shrink-0 text-muted" aria-hidden="true" />
              <span className="truncate">{CONTACT_INFO.email}</span>
            </a>
          )}

          {showPhone && (
            <a
              href={`tel:${CONTACT_INFO.phone.replace(/\s+/g, "")}`}
              className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-2 font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <Phone size={17} className="shrink-0 text-muted" aria-hidden="true" />
              <span>{CONTACT_INFO.phone}</span>
            </a>
          )}
        </div>
      </div>

      <p className="rounded-2xl border border-line bg-chip/60 px-4 py-3 text-center text-sm font-medium text-ink">
        Staff accounts: contact the system administrator.
      </p>
    </section>
  );
}

export default ForgotPasswordPage;
