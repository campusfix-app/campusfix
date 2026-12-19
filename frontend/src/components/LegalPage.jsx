import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { LEGAL_LAST_UPDATED } from "../data/legal";

function LegalPage({ content }) {
  const navigate = useNavigate();

  function handleBack() {
    if (window.opener || window.history.length <= 1) {
      window.close();
      // Fallback if the browser blocks closing the tab
      navigate("/login");
      return;
    }
    navigate(-1);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back
        </button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-1 text-xs text-muted">
          Last updated: {LEGAL_LAST_UPDATED}
        </p>
      </div>

      <article className="space-y-6 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
        {content.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="text-lg font-bold text-ink">{section.heading}</h2>

            {section.paragraphs?.map((text, idx) => (
              <p
                key={idx}
                className="text-sm leading-relaxed text-ink/85 sm:text-base"
              >
                {text}
              </p>
            ))}

            {section.bullets && (
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink/85 sm:text-base">
                {section.bullets.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}

export default LegalPage;
