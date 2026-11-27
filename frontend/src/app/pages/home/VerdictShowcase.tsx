import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VerdictFinalist {
  rank: string;
  id: string;
  name: string;
  specs: string;
  fitScore: number;
  headline: string;
  summary: string;
  whyItFits: Array<{ label: string; detail: string }>;
  tradeoffs: string[];
  sourceNote: string;
}

const VERDICT_FINALISTS: readonly VerdictFinalist[] = [
  {
    rank: '#1',
    id: 'macbook-air-15-m3',
    name: 'Apple MacBook Air 15" M3',
    specs: '16GB / 512GB · 1.51kg',
    fitScore: 94,
    headline: 'Best Overall Choice: Apple MacBook Air 15" M3',
    summary:
      'Delivers strong ProRes timeline scrubbing per watt in a silent fanless chassis, paired with reliable all-day battery life.',
    whyItFits: [
      {
        label: '16GB Unified Memory',
        detail:
          'Handles 4K timelines and multi-app creative workflows smoothly under the ₹1,00,000 cap.',
      },
      {
        label: 'Silent fanless design',
        detail:
          'Remains completely noiseless during voiceover recording and studio sessions.',
      },
      {
        label: 'Liquid Retina 500 nits',
        detail:
          'Factory-calibrated wide-color P3 display for dependable color grading on the move.',
      },
    ],
    tradeoffs: [
      'Dual external display output requires closing the built-in laptop lid.',
      'Port selection is limited to 2x Thunderbolt and MagSafe charging.',
    ],
    sourceNote: 'Grounded in 18 verified specs & approved shopper reviews',
  },
  {
    rank: '#2',
    id: 'dell-xps-13-9340',
    name: 'Dell XPS 13 9340',
    specs: 'Core Ultra 7 · 16GB / 512GB · 1.19kg',
    fitScore: 86,
    headline: 'Best Ultraportable: Dell XPS 13 9340',
    summary:
      'Shaves over 300g off the 15-inch Air for frequent flyers while offering a sharp 120Hz InfinityEdge panel.',
    whyItFits: [
      {
        label: '1.19kg machined aluminum',
        detail:
          'Compact 13.4-inch footprint fits easily on cramped tray tables and small desks.',
      },
      {
        label: '120Hz variable refresh',
        detail:
          'Smoother timeline scrubbing and UI responsiveness than standard 60Hz panels.',
      },
      {
        label: 'Intel Arc iGPU + NPU',
        detail:
          'Hardware-accelerated AV1 encode helps speed up web and YouTube exports.',
      },
    ],
    tradeoffs: [
      'Capacitive touch function row lacks physical tactile feedback.',
      'Only 2x Thunderbolt 4 ports with no built-in headphone jack.',
    ],
    sourceNote: 'Grounded in 18 verified specs & approved shopper reviews',
  },
  {
    rank: '#3',
    id: 'thinkpad-t14s-gen-5',
    name: 'Lenovo ThinkPad T14s Gen 5',
    specs: 'Snapdragon X Elite · 16GB / 512GB · 1.24kg',
    fitScore: 83,
    headline: 'Best Keyboard & Ports: Lenovo ThinkPad T14s Gen 5',
    summary:
      'Combines full-size HDMI and USB-A connectivity with a best-in-class travel keyboard and multi-day endurance.',
    whyItFits: [
      {
        label: 'Full I/O without dongles',
        detail:
          'Includes 2x USB4, 2x USB-A, and full-size HDMI 2.1 for studio monitors.',
      },
      {
        label: '1.5mm key-travel keyboard',
        detail:
          'Ideal for heavy scripting, documentation, and long editing sessions.',
      },
      {
        label: 'Low-power 14" IPS matte',
        detail:
          'Anti-glare finish reduces reflections under harsh café or studio lighting.',
      },
    ],
    tradeoffs: [
      'Base 400-nit IPS panel has narrower color gamut than the MacBook Retina.',
      'Some niche Windows x86 plugins run through Prism emulation.',
    ],
    sourceNote: 'Grounded in 18 verified specs & approved shopper reviews',
  },
];

export function VerdictShowcase() {
  const [selectedId, setSelectedId] = useState<string>(VERDICT_FINALISTS[0].id);
  const activeFinalist =
    VERDICT_FINALISTS.find((item) => item.id === selectedId) ??
    VERDICT_FINALISTS[0];

  return (
    <div className="mt-12 sm:mt-16">
      <div className="overflow-hidden rounded-surface border border-border/80 bg-card shadow-float">
        {/* Window chrome header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/40 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-3 shrink-0 rounded-full bg-destructive/60" />
            <span className="size-3 shrink-0 rounded-full bg-warning/60" />
            <span className="size-3 shrink-0 rounded-full bg-positive/60" />
            <span className="ml-2 truncate font-mono text-xs text-muted-foreground">
              pickwise.app/verdict · Interactive preview
            </span>
          </div>
          <Badge
            variant="outline"
            className="gap-1 border-primary/30 text-xs font-normal text-primary"
          >
            <ShieldCheck
              className="size-3"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            Audited hardware specs
          </Badge>
        </div>

        {/* Showcase content: Verdict signature demo */}
        <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:gap-8 lg:p-8">
          {/* Left side: Interactive finalist selector */}
          <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Scale
                  className="size-3.5 text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Active comparison · 3 finalists (click to inspect)</span>
              </div>
              <h2 className="mt-1.5 font-heading text-xl font-semibold text-foreground">
                Laptops for 4K video editing &amp; travel
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Evaluated across 18 normalized specifications under a ₹1,00,000
                budget cap.
              </p>
            </div>

            <div
              className="space-y-2.5"
              role="group"
              aria-label="Preview finalist verdicts"
            >
              {VERDICT_FINALISTS.map((item) => {
                const isSelected = item.id === activeFinalist.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-control border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      isSelected
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-border/70 bg-card hover:border-primary/30 hover:bg-muted/40',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {item.rank}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {item.name}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {item.specs}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={isSelected ? 'default' : 'outline'}
                      className={cn(
                        'shrink-0 tabular-nums',
                        isSelected
                          ? 'bg-positive/15 font-semibold text-positive hover:bg-positive/15'
                          : 'text-muted-foreground',
                      )}
                    >
                      {item.fitScore}% Fit
                    </Badge>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
              <CheckCircle2
                className="size-4 shrink-0 text-positive"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>All finalists verified within target budget</span>
            </div>
          </div>

          {/* Right side: Pickwise Signature Verdict Card */}
          <div className="flex flex-col justify-between rounded-card border-y border-r border-l-4 border-border/80 border-l-accent bg-verdict-surface p-5 sm:p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-3">
                <div className="flex items-center gap-2">
                  <AiMark className="size-4 text-accent" />
                  <span className="font-heading text-sm font-semibold text-foreground">
                    Verdict &amp; Fit Analysis
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Fit</span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-200"
                        style={{ width: `${activeFinalist.fitScore}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-foreground tabular-nums">
                      {activeFinalist.fitScore}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  {activeFinalist.headline}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activeFinalist.summary}
                </p>
              </div>

              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-foreground">
                  Why it fits
                </div>
                <ul className="space-y-1.5 text-xs text-foreground sm:text-sm">
                  {activeFinalist.whyItFits.map((point) => (
                    <li key={point.label} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-positive"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>
                        <strong>{point.label}:</strong> {point.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 space-y-2">
                <div className="text-xs font-semibold text-foreground">
                  Trade-offs to know
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground sm:text-sm">
                  {activeFinalist.tradeoffs.map((tradeoff) => (
                    <li key={tradeoff} className="flex items-start gap-2">
                      <Minus
                        className="mt-0.5 size-4 shrink-0 text-destructive"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{tradeoff}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/40 pt-3 text-xs text-muted-foreground">
              <span>{activeFinalist.sourceNote}</span>
              <div className="flex items-center gap-2">
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-control"
                >
                  <Link to="/products?category=laptops">Browse laptops</Link>
                </Button>
                <Button asChild size="sm" className="h-8 rounded-control">
                  <Link to="/compare">
                    Open Compare
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
