import { Headphones, Laptop, Monitor, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/use-auth';
import {
  type PromptSuggestion,
  STARTER_PROMPT_SUGGESTIONS,
} from '../lib/assistant-prompts';

interface AssistantPromptSuggestionsProps {
  onSelect: (suggestion: PromptSuggestion) => void;
  disabled?: boolean;
  isQuotaExhausted?: boolean;
}

const PROMPT_ICONS = [Laptop, Headphones, Monitor];

export function AssistantPromptSuggestions({
  onSelect,
  disabled = false,
  isQuotaExhausted = false,
}: AssistantPromptSuggestionsProps) {
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(' ')[0] : null;

  const isButtonDisabled = disabled || isQuotaExhausted;

  return (
    <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
      {/* Clean Brand Emblem */}
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl border border-accent/35 bg-verdict-surface">
        <AiMark className="size-6 text-accent" />
      </div>

      {/* Welcoming Headline */}
      <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {firstName ? `Welcome, ${firstName}!` : 'What are you shopping for?'}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Ask in plain language. Every recommendation is grounded in verified
        catalog specs and your budget cap.
      </p>

      {/* Quota Exhausted Notice banner */}
      {isQuotaExhausted && (
        <div
          role="alert"
          className="mt-5 flex w-full max-w-lg flex-col items-center justify-between gap-3 rounded-card border border-negative/30 bg-negative-subtle p-4 text-center sm:flex-row sm:text-left"
        >
          <div>
            <p className="text-xs font-semibold text-foreground">
              Daily AI limit reached
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              You&apos;ve used today&apos;s AI answers. Your quota resets at
              midnight UTC.
            </p>
          </div>
          <Button
            asChild
            size="sm"
            variant="default"
            className="h-8 shrink-0 text-xs font-semibold"
          >
            <Link to="/products">Browse catalog</Link>
          </Button>
        </div>
      )}

      {/* Compact Starter Prompt Cards */}
      <div className="mt-7 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
        {STARTER_PROMPT_SUGGESTIONS.map((suggestion, index) => {
          const Icon = PROMPT_ICONS[index % PROMPT_ICONS.length] ?? Sparkles;
          const budgetLabel = suggestion.budget
            ? `Under ₹${suggestion.budget.toLocaleString('en-IN')}`
            : suggestion.category
              ? suggestion.category.toUpperCase()
              : null;

          return (
            <button
              key={suggestion.text}
              type="button"
              disabled={isButtonDisabled}
              onClick={() => onSelect(suggestion)}
              className="group flex cursor-pointer flex-col justify-between gap-3 rounded-card border border-border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex size-8 items-center justify-center rounded-control bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                {budgetLabel && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium text-muted-foreground tabular-nums"
                  >
                    {budgetLabel}
                  </Badge>
                )}
              </div>

              <p className="text-xs leading-snug font-medium text-foreground">
                {suggestion.text}
              </p>
            </button>
          );
        })}
      </div>

      {/* Quiet Grounding Metadata */}
      <p className="mt-5 text-xs text-muted-foreground">
        <span>Real catalog products only</span>
        <span aria-hidden="true"> · </span>
        <span>Strict budget grounding</span>
        <span aria-hidden="true"> · </span>
        <span>Honest trade-offs</span>
      </p>
    </div>
  );
}
