import { useNavigate } from "react-router-dom";
import { ArrowLeft, Asterisk, Briefcase, Code2, ExternalLink } from "lucide-react";

const STEPS = [
  {
    num: "1",
    title: "Report",
    text: "Spot a broken projector, light, or leak? Submit it with the building and room.",
  },
  {
    num: "2",
    title: "Me too",
    text: "Other students confirm the same issue so urgent problems rise to the top.",
  },
  {
    num: "3",
    title: "Staff fixes",
    text: "Facilities staff review reports, update progress, and mark them resolved.",
  },
];

const TEAM = [
  {
    name: "Eyosiyas Desta",
    role: "Frontend Engineer",
    github: "https://github.com/eyosiyasdesta",
    linkedin: "https://www.linkedin.com/in/eyosiyas-desta-73b593383/",
  },
  {
    name: "Kena Zewude",
    role: "Backend Engineer",
    github: "https://github.com/donum-006",
    linkedin: "https://www.linkedin.com/in/kena-zewude-11b912411/",
  },
];

function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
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

      {/* Hero */}
      <section className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#111827] text-white">
            <Asterisk size={24} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              About CampusFix
            </h1>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Version 1.0.0
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink/85 sm:text-base">
          CampusFix is a crowdsourced campus maintenance tracker. Students
          report broken facilities in seconds, and facilities staff track and
          resolve them in one shared place.
        </p>
      </section>

      {/* How it works */}
      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-muted">
          How it works
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-3xl border border-line bg-surface p-4 shadow-sm"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-bold text-ink">
                {step.num}
              </span>
              <h3 className="mt-3 font-bold text-ink">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="space-y-3">
        <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-muted">
          The team
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="rounded-3xl border border-line bg-surface p-5 shadow-sm"
            >
              <p className="font-bold text-ink">{member.name}</p>
              <p className="text-xs text-muted">{member.role}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={member.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-xs font-semibold text-ink transition hover:bg-chip"
                >
                  <Code2 size={14} aria-hidden="true" />
                  GitHub
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line bg-bg px-3 text-xs font-semibold text-ink transition hover:bg-chip"
                >
                  <Briefcase size={14} aria-hidden="true" />
                  LinkedIn
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
