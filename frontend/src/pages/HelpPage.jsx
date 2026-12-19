import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, FileText, Info, Mail, ShieldCheck } from "lucide-react";

const HELP_LINKS = [
  {
    to: "/help/about",
    title: "About CampusFix",
    subtitle: "How it works, the team, and app version",
    icon: Info,
  },
  {
    to: "/help/contact",
    title: "Contact Facilities",
    subtitle: "Office email, phone, hours, and location",
    icon: Mail,
  },
  {
    to: "/help/privacy",
    title: "Privacy Policy",
    subtitle: "What we store, who can see it, and account deletion",
    icon: ShieldCheck,
  },
  {
    to: "/help/terms",
    title: "Terms & Rules",
    subtitle: "Community guidelines and what can get an account banned",
    icon: FileText,
  },
];

function HelpPage() {
  const navigate = useNavigate();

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
          Help & About
        </h1>
        <p className="mt-1 text-sm text-muted">
          Contact the facilities office or read how CampusFix works.
        </p>
      </div>

      <section className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        {HELP_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex min-h-[60px] items-center justify-between gap-3 px-5 py-4 transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ink"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-chip text-ink">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="truncate text-xs text-muted">{item.subtitle}</p>
                </div>
              </div>
              <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
            </Link>
          );
        })}
      </section>
    </div>
  );
}

export default HelpPage;
