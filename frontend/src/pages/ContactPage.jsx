import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Clock, Mail, MapPin, Phone, Plus } from "lucide-react";
import { CONTACT_INFO } from "../data/contact";

function ContactRow({ icon: Icon, label, value, href }) {
  return (
    <div className="flex items-start gap-3 px-5 py-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-chip text-ink">
        <Icon size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted">{label}</p>
        {href ? (
          <a
            href={href}
            className="mt-0.5 block break-words text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {value}
          </a>
        ) : (
          <p className="mt-0.5 break-words text-sm font-semibold text-ink">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function ContactPage() {
  const navigate = useNavigate();
  const emailIsPlaceholder = CONTACT_INFO.email.startsWith("TODO:");
  const phoneIsPlaceholder = CONTACT_INFO.phone.startsWith("TODO:");

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Contact Facilities
        </h1>
        <p className="mt-1 text-sm text-muted">
          {CONTACT_INFO.officeName}
        </p>
      </div>

      <section className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        <ContactRow
          icon={Mail}
          label="Email"
          value={CONTACT_INFO.email}
          href={emailIsPlaceholder ? undefined : `mailto:${CONTACT_INFO.email}`}
        />
        <ContactRow
          icon={Phone}
          label="Phone"
          value={CONTACT_INFO.phone}
          href={phoneIsPlaceholder ? undefined : `tel:${CONTACT_INFO.phone}`}
        />
        <ContactRow
          icon={Clock}
          label="Office hours"
          value={CONTACT_INFO.officeHours}
        />
        <ContactRow
          icon={MapPin}
          label="Location"
          value={CONTACT_INFO.location}
        />
      </section>

      <Link
        to="/report"
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-ink shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        <Plus size={18} aria-hidden="true" />
        Report an issue
      </Link>
    </div>
  );
}

export default ContactPage;
