import { CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router';

const ENGINEERING_HIGHLIGHTS = [
  {
    index: '01',
    title: 'Algorithmic Value Score',
    description:
      'Ranks every device 0–100 by benchmarking normalized spec percentiles against category price percentiles.',
    to: '/products?sort=value',
    cta: 'Sort by Value Score',
  },
  {
    index: '02',
    title: 'Per-Row Matrix Winner Math',
    description:
      'Line up 2 to 4 finalists side by side with automatic higher/lower-is-better row winners and shareable links.',
    to: '/compare',
    cta: 'Open Compare Matrix',
  },
  {
    index: '03',
    title: 'Database-Grounded AI & Quotas',
    description:
      'Prompts are constrained strictly to PostgreSQL candidate IDs, validated against your budget, and protected by Redis daily quotas.',
    to: '/assistant',
    cta: 'Try the Assistant',
  },
] as const;

const COMPARISON_ROWS = [
  {
    feature: 'Search Ranking',
    traditional: 'Sponsored listings & paid placement bias',
    pickwise: 'PostgreSQL tsvector + pg_trgm typo tolerance, zero ads',
  },
  {
    feature: 'Budget Guardrail',
    traditional: 'Upsells items well above your ceiling',
    pickwise: 'Server-side price validation strictly enforces your cap',
  },
  {
    feature: 'AI Grounding',
    traditional: 'Unverified LLM claims & invented SKU names',
    pickwise: 'Every recommended ID verified against live catalog rows',
  },
  {
    feature: 'Spec Matrix',
    traditional: '40 open tabs with inconsistent jargon',
    pickwise: 'Unified 2–4 product grid with per-row winner detection',
  },
] as const;

export function ArchitectureAndFlowSection() {
  return (
    <section
      aria-labelledby="pillars-heading"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Editorial Column */}
        <div className="lg:col-span-5">
          <h2
            id="pillars-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Built for decision clarity, not sponsored clicks.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every recommendation combines deterministic spec math with
            database-grounded AI reasoning.
          </p>

          <div className="mt-6 divide-y divide-border/70 border-t border-b border-border/70">
            {ENGINEERING_HIGHLIGHTS.map((item) => (
              <div key={item.index} className="py-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {item.index}
                  </span>
                  <h3 className="font-heading text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-1 pl-7 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {item.description}
                </p>
                <div className="mt-2 pl-7">
                  <Link
                    to={item.to}
                    className="text-xs font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                  >
                    {item.cta} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Precision Comparison Table */}
        <div className="overflow-hidden rounded-surface border border-border bg-card lg:col-span-7">
          <div className="border-b border-border/70 px-5 py-4">
            <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
              Pickwise vs. typical marketplace search
            </h3>
          </div>
          <div className="md:overflow-x-auto">
            <table className="block w-full text-left text-sm md:table">
              <thead className="hidden border-b border-border bg-muted/50 text-xs font-semibold text-muted-foreground uppercase md:table-header-group">
                <tr>
                  <th scope="col" className="px-5 py-3">
                    Dimension
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Typical Search
                  </th>
                  <th
                    scope="col"
                    className="bg-verdict-surface px-5 py-3 text-foreground"
                  >
                    Pickwise
                  </th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-border/60 md:table-row-group">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.feature}
                    className="block space-y-2 p-4 md:table-row md:space-y-0 md:p-0"
                  >
                    <th
                      scope="row"
                      className="block px-0 py-0 font-heading text-sm font-semibold text-foreground md:table-cell md:px-5 md:py-4 md:font-sans md:whitespace-nowrap"
                    >
                      {row.feature}
                    </th>
                    <td className="block px-0 py-0 text-xs text-muted-foreground md:table-cell md:px-5 md:py-4 sm:text-sm">
                      <span className="mb-1 block text-[11px] font-semibold text-muted-foreground md:hidden">
                        Typical search
                      </span>
                      <div className="flex items-start gap-2">
                        <XCircle
                          className="mt-0.5 size-4 shrink-0 text-negative/75"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>{row.traditional}</span>
                      </div>
                    </td>
                    <td className="block rounded-control bg-verdict-surface p-3 text-xs font-medium text-foreground md:table-cell md:rounded-none md:px-5 md:py-4 sm:text-sm">
                      <span className="mb-1 block text-[11px] font-semibold text-foreground md:hidden">
                        Pickwise
                      </span>
                      <div className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-positive"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>{row.pickwise}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
