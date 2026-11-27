import { useState } from 'react';
import { ArrowRight, Check, Minus, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VerdictFinalist {
  id: string;
  shortLabel: string;
  name: string;
  specs: string;
  price: string;
  fitScore: number;
  headline: string;
  summary: string;
  whyItFits: string[];
  tradeoff: string;
  sourceNote: string;
}

const VERDICT_FINALISTS: readonly VerdictFinalist[] = [
  {
    id: 'macbook-air-15-m3',
    shortLabel: 'MacBook Air 15"',
    name: 'Apple MacBook Air 15" M3',
    specs: '16GB / 512GB · 1.51kg',
    price: '₹96,900',
    fitScore: 94,
    headline: 'Best Overall Choice: MacBook Air 15" M3',
    summary:
      'Sustained 4K ProRes scrubbing in a silent fanless chassis with all-day battery life.',
    whyItFits: [
      '16GB unified memory handles multi-track 4K edits smoothly under ₹1L',
      'Factory-calibrated Liquid Retina P3 display at 500 nits brightness',
    ],
    tradeoff: 'Dual external displays require closing the built-in lid',
    sourceNote: '18 specs · 214 verified reviews',
  },
  {
    id: 'dell-xps-13-9340',
    shortLabel: 'Dell XPS 13',
    name: 'Dell XPS 13 9340',
    specs: 'Core Ultra 7 · 16GB / 512GB · 1.19kg',
    price: '₹94,900',
    fitScore: 86,
    headline: 'Best Ultraportable: Dell XPS 13 9340',
    summary:
      'Over 300g lighter for frequent travel with a fluid 120Hz InfinityEdge display.',
    whyItFits: [
      '1.19kg CNC aluminum footprint fits easily on compact travel desks',
      'Intel Arc hardware AV1 encoder accelerates web video exports',
    ],
    tradeoff: 'Capacitive touch function row lacks physical key travel',
    sourceNote: '18 specs · 142 verified reviews',
  },
  {
    id: 'thinkpad-t14s-gen-5',
    shortLabel: 'ThinkPad T14s',
    name: 'Lenovo ThinkPad T14s Gen 5',
    specs: 'Snapdragon X Elite · 16GB / 512GB · 1.24kg',
    price: '₹98,500',
    fitScore: 83,
    headline: 'Best Keyboard & I/O: ThinkPad T14s Gen 5',
    summary:
      'Full-size HDMI and USB-A ports paired with a tactile travel keyboard.',
    whyItFits: [
      '2x USB4, 2x USB-A, and full HDMI 2.1 — zero dongles needed',
      'Anti-glare 14" matte display cuts reflections in bright cafés',
    ],
    tradeoff: 'Base IPS panel has narrower gamut than Retina P3',
    sourceNote: '18 specs · 98 verified reviews',
  },
];

export function VerdictShowcase() {
  const [selectedId, setSelectedId] = useState<string>(VERDICT_FINALISTS[0].id);
  const active =
    VERDICT_FINALISTS.find((item) => item.id === selectedId) ??
    VERDICT_FINALISTS[0];

  return (
    <div className="rounded-surface border border-border bg-card p-4 shadow-float sm:p-5">
      {/* Segmented Finalist Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <ShieldCheck className="size-3.5 text-positive" aria-hidden="true" />
          <span>Sample Verdict · Under ₹1,00,000</span>
        </div>
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {active.price}
        </span>
      </div>

      <div
        role="group"
        aria-label="Preview finalist verdicts"
        className="mt-3 grid grid-cols-3 gap-1.5 rounded-control bg-muted p-1"
      >
        {VERDICT_FINALISTS.map((item) => {
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(item.id)}
              className={cn(
                'cursor-pointer truncate rounded-sm px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring',
                isSelected
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Signature Verdict Surface */}
      <div className="mt-4 rounded-card border-y border-r border-l-4 border-border/80 border-l-accent bg-verdict-surface p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-border/50 pb-3">
          <div className="flex items-center gap-2">
            <AiMark className="size-4 text-accent" />
            <span className="font-heading text-sm font-semibold text-foreground">
              Verdict
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Fit</span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-200"
                style={{ width: `${active.fitScore}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-foreground tabular-nums">
              {active.fitScore}%
            </span>
          </div>
        </div>

        <div className="mt-3.5">
          <h2 className="font-heading text-base leading-snug font-bold text-foreground sm:text-lg">
            {active.headline}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{active.specs}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {active.summary}
          </p>
        </div>

        <ul className="mt-3.5 space-y-2 text-xs text-foreground">
          {active.whyItFits.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-positive"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
          <li className="flex items-start gap-2 text-muted-foreground">
            <Minus
              className="mt-0.5 size-3.5 shrink-0 text-negative"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>{active.tradeoff}</span>
          </li>
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          <span className="text-[11px] text-muted-foreground">
            {active.sourceNote}
          </span>
          <Button asChild size="xs" className="rounded-control">
            <Link to="/compare">
              Compare all 3
              <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
