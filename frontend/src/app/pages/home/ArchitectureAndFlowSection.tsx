import {
  ArrowRight,
  CheckCircle2,
  Columns3,
  MessageSquareText,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const COMPARISON_ROWS = [
  {
    feature: 'Search & Matching',
    traditional: 'Keyword-only match with promoted listings at the top',
    pickwise:
      'PostgreSQL tsvector full-text search + pg_trgm typo tolerance, zero paid ranks',
  },
  {
    feature: 'Budget Enforcement',
    traditional: 'Upsells items well above your target price ceiling',
    pickwise:
      'Server-side price validation strictly enforces your hard budget cap',
  },
  {
    feature: 'AI Recommendations',
    traditional: 'Generic LLM replies that can invent specs or SKU names',
    pickwise:
      'Database-grounded prompts: every recommended ID is verified against PostgreSQL',
  },
  {
    feature: 'Spec Comparison',
    traditional: 'Switching across dozens of unstandardized retailer tabs',
    pickwise:
      'Interactive 2–4 product matrix with per-row winner math and shareable links',
  },
] as const;

export function ArchitectureAndFlowSection() {
  return (
    <section
      aria-labelledby="pillars-heading"
      className="mx-auto w-full max-w-7xl space-y-16 px-4 sm:px-6"
    >
      <div>
        <div className="max-w-2xl">
          <h2
            id="pillars-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            How Pickwise cuts through decision fatigue
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            Three deterministic and AI systems working together so every
            recommendation stays grounded in real catalog rows.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Pillar 1: Value Score */}
          <Card className="flex flex-col justify-between rounded-card border-border/80 bg-card p-6 shadow-xs">
            <div>
              <div className="flex size-11 items-center justify-center rounded-control bg-accent/15 text-warning dark:text-accent">
                <TrendingUp
                  className="size-5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
                Algorithmic Value Score
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Scores every device 0–100 by comparing its normalized hardware
                spec percentile against its price percentile within the same
                category.
              </p>

              <div className="mt-5 rounded-control border border-border/60 bg-muted/40 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    Example Value Breakdown
                  </span>
                  <Badge className="bg-accent font-bold text-accent-foreground">
                    92 / 100
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-baseline justify-between gap-2">
                    <span>Hardware Spec Percentile</span>
                    <span className="shrink-0 font-mono font-medium text-foreground">
                      88th
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span>Price Bracket Position</span>
                    <span className="text-right font-mono font-medium text-positive">
                      34th (Budget-friendly)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5">
              <Button asChild variant="ghost" className="p-0 text-primary">
                <Link to="/products?sort=value">
                  Browse by Value Score
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Pillar 2: Side-by-Side Matrix */}
          <Card className="flex flex-col justify-between rounded-card border-border/80 bg-card p-6 shadow-xs">
            <div>
              <div className="flex size-11 items-center justify-center rounded-control bg-primary/10 text-primary">
                <Columns3
                  className="size-5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
                Side-by-Side Spec Matrix
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Compare 2 to 4 devices in a unified grid with automatic per-row
                winner detection, difference filtering, and shareable links.
              </p>

              <div className="mt-5 space-y-2 rounded-control border border-border/60 bg-muted/40 p-4 text-xs">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <span className="text-muted-foreground">Battery Life</span>
                  <span className="rounded bg-positive/15 px-2 py-0.5 font-semibold text-positive">
                    ✓ 5,500mAh (Winner)
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <span className="text-muted-foreground">Refresh Rate</span>
                  <span className="font-mono text-foreground">120Hz LTPO</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Weight</span>
                  <span className="rounded bg-positive/15 px-2 py-0.5 font-semibold text-positive">
                    ✓ 167g (Lighter)
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5">
              <Button asChild variant="ghost" className="p-0 text-primary">
                <Link to="/compare">
                  Open Comparison Tool
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Pillar 3: Grounded Assistant */}
          <Card className="flex flex-col justify-between rounded-card border-border/80 bg-card p-6 shadow-xs">
            <div>
              <div className="flex size-11 items-center justify-center rounded-control bg-secondary text-foreground">
                <MessageSquareText
                  className="size-5 text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 font-heading text-xl font-bold text-foreground">
                Database-Grounded AI &amp; Quotas
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Assistant calls filter PostgreSQL candidates first, validate
                returned product IDs and budgets in code, and meter usage via
                Redis daily counters.
              </p>

              <div className="mt-5 space-y-2 rounded-control border border-border/60 bg-muted/40 p-4 text-xs">
                <div className="rounded-control bg-card p-2.5 text-foreground shadow-xs">
                  &ldquo;Ultrabook for coding under ₹85,000&rdquo;
                </div>
                <div className="flex items-center gap-1.5 font-medium text-primary">
                  <AiMark className="size-3.5 text-accent" />
                  <span>
                    Verified DB product IDs · Fallback safe on provider timeout
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5">
              <Button asChild variant="ghost" className="p-0 text-primary">
                <Link to="/assistant">
                  Chat with the Assistant
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Compact Responsive Comparison Table */}
      <div className="overflow-hidden rounded-surface border border-border/80 bg-card shadow-xs">
        <div className="border-b border-border/60 px-6 py-4">
          <h3 className="font-heading text-lg font-bold text-foreground">
            Pickwise vs. typical marketplace search
          </h3>
        </div>
        <div className="md:overflow-x-auto">
          <table className="block w-full text-left text-sm md:table">
            <thead className="hidden border-b border-border/80 bg-muted/50 text-xs font-semibold text-foreground uppercase md:table-header-group">
              <tr>
                <th scope="col" className="px-6 py-3.5">
                  Dimension
                </th>
                <th scope="col" className="px-6 py-3.5 text-muted-foreground">
                  Typical Retail Search
                </th>
                <th
                  scope="col"
                  className="bg-primary/10 px-6 py-3.5 text-primary"
                >
                  Pickwise Architecture
                </th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-border/60 md:table-row-group">
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="block space-y-2.5 p-4 transition-colors hover:bg-muted/20 md:table-row md:space-y-0 md:p-0"
                >
                  <th
                    scope="row"
                    className="block px-0 py-0 font-heading text-base font-semibold text-foreground md:table-cell md:px-6 md:py-4 md:font-sans md:text-sm"
                  >
                    {row.feature}
                  </th>
                  <td className="block px-0 py-0 text-muted-foreground md:table-cell md:px-6 md:py-4">
                    <span className="mb-1 block text-xs font-semibold text-muted-foreground md:hidden">
                      Typical retail search
                    </span>
                    <div className="flex items-start gap-2 md:items-center">
                      <XCircle
                        className="mt-0.5 size-4 shrink-0 text-destructive/70 md:mt-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{row.traditional}</span>
                    </div>
                  </td>
                  <td className="block rounded-control bg-primary/5 p-3 font-medium text-foreground md:table-cell md:rounded-none md:px-6 md:py-4">
                    <span className="mb-1 block text-xs font-semibold text-primary md:hidden">
                      Pickwise
                    </span>
                    <div className="flex items-start gap-2 md:items-center">
                      <CheckCircle2
                        className="mt-0.5 size-4 shrink-0 text-positive md:mt-0"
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
    </section>
  );
}
