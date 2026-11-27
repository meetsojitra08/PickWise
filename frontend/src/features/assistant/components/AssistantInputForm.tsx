import { type KeyboardEvent, useMemo, useState } from 'react';
import { ArrowUp, CornerDownLeft, Sparkles, Tag, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCatalogCategories } from '@/features/catalog/hooks/use-catalog-data';
import type { CatalogCategory } from '@/features/catalog/types/catalog-api';
import { cn } from '@/lib/utils';
import type { SendMessagePayload } from '../types/assistant';

interface AssistantInputFormProps {
  onSubmit: (payload: SendMessagePayload) => void;
  isPending?: boolean;
  isQuotaExhausted?: boolean;
  initialPrompt?: string;
  initialCategory?: string;
  initialBudget?: number;
  hasPreferencesApplied?: boolean;
  className?: string;
}

function flattenCategories(categories: CatalogCategory[]): CatalogCategory[] {
  return categories.flatMap((cat) => [
    cat,
    ...flattenCategories(cat.children ?? []),
  ]);
}

export function AssistantInputForm({
  onSubmit,
  isPending = false,
  isQuotaExhausted = false,
  initialPrompt = '',
  initialCategory = '',
  initialBudget,
  hasPreferencesApplied = false,
  className,
}: AssistantInputFormProps) {
  const [message, setMessage] = useState(initialPrompt);
  const [category, setCategory] = useState(initialCategory);
  const [budgetMax, setBudgetMax] = useState<string>(
    initialBudget !== undefined ? String(initialBudget) : '',
  );
  const [isUserCleared, setIsUserCleared] = useState(false);

  const [prevInitialPrompt, setPrevInitialPrompt] = useState(initialPrompt);
  if (initialPrompt !== prevInitialPrompt) {
    setPrevInitialPrompt(initialPrompt);
    setMessage(initialPrompt);
  }

  const [prevInitialCategory, setPrevInitialCategory] =
    useState(initialCategory);
  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory);
    if (!isUserCleared) {
      setCategory(initialCategory);
    }
  }

  const [prevInitialBudget, setPrevInitialBudget] = useState(initialBudget);
  if (initialBudget !== prevInitialBudget) {
    setPrevInitialBudget(initialBudget);
    if (!isUserCleared) {
      setBudgetMax(initialBudget !== undefined ? String(initialBudget) : '');
    }
  }

  const { data: categoriesResponse } = useCatalogCategories();
  const flatCategories = useMemo(
    () =>
      categoriesResponse ? flattenCategories(categoriesResponse.data) : [],
    [categoriesResponse],
  );

  // Derived category: if active catalog categories are loaded and the selected category is not valid, treat as empty
  const isCategoryValid =
    category === '' ||
    flatCategories.length === 0 ||
    flatCategories.some((c) => c.slug === category);
  const effectiveCategory = isCategoryValid ? category : '';

  const isPreferencesActive =
    hasPreferencesApplied &&
    !isUserCleared &&
    (effectiveCategory === initialCategory ||
      budgetMax ===
        (initialBudget !== undefined ? String(initialBudget) : '')) &&
    (effectiveCategory !== '' || budgetMax !== '');

  function handleClearFilters() {
    setIsUserCleared(true);
    setCategory('');
    setBudgetMax('');
  }

  const trimmedMessage = message.trim();
  const isValidLength =
    trimmedMessage.length >= 2 && trimmedMessage.length <= 500;
  const canSubmit = !isPending && !isQuotaExhausted && isValidLength;

  function handleSubmit() {
    if (!canSubmit) return;

    const parsedBudget =
      budgetMax.trim() !== '' && !Number.isNaN(Number(budgetMax))
        ? Number(budgetMax)
        : null;

    onSubmit({
      message: trimmedMessage,
      category: effectiveCategory.trim() !== '' ? effectiveCategory : null,
      budget_max: parsedBudget,
    });

    setMessage('');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className={cn('relative space-y-2', className)}>
      {isQuotaExhausted && (
        <div
          role="alert"
          className="rounded-xl border border-negative/30 bg-negative/10 px-3.5 py-2.5 text-xs font-medium text-negative shadow-2xs"
        >
          You&apos;ve used today&apos;s AI answers. Browse and filter products
          in the meantime.
        </div>
      )}

      {/* Main Unified Input Capsule */}
      <div
        className={cn(
          'relative rounded-surface border border-border bg-card p-3 shadow-float transition-colors sm:px-4 sm:py-3',
          'focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/20',
          isQuotaExhausted && 'cursor-not-allowed opacity-60',
        )}
      >
        {/* Textarea first — natural chat feel */}
        <label htmlFor="assistant-message" className="sr-only">
          Message to assistant
        </label>
        <Textarea
          id="assistant-message"
          rows={1}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isPending || isQuotaExhausted}
          placeholder={
            isQuotaExhausted
              ? 'Daily AI limit reached'
              : "Ask anything (e.g., 'Laptop for video editing under ₹90,000')"
          }
          maxLength={500}
          className="min-h-10 max-h-32 resize-none border-0 bg-transparent px-0 py-1 text-sm leading-relaxed shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
        />

        {/* Single Clean Bottom Toolbar: Filters + Counter + Send */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {/* Category Select Pill */}
            <div className="relative flex min-w-0 items-center">
              <Tag
                className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="assistant-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="assistant-category"
                aria-label="Filter by category"
                value={effectiveCategory}
                onChange={(e) => {
                  setIsUserCleared(false);
                  setCategory(e.target.value);
                }}
                disabled={isPending || isQuotaExhausted}
                className="h-9 cursor-pointer appearance-none rounded-full border border-border/80 bg-muted/50 pr-7 pl-8 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:h-8"
              >
                <option value="">All categories</option>
                {flatCategories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2.5 text-[10px] text-muted-foreground">
                ▾
              </span>
            </div>

            {/* Budget Input Pill — wide enough so "Max budget (₹)" never clips */}
            <div className="relative flex min-w-0 items-center">
              <Wallet
                className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="assistant-budget" className="sr-only">
                Maximum budget in rupees
              </label>
              <input
                id="assistant-budget"
                type="number"
                min={0}
                step={500}
                placeholder="Max budget (₹)"
                value={budgetMax}
                onChange={(e) => {
                  setIsUserCleared(false);
                  setBudgetMax(e.target.value);
                }}
                disabled={isPending || isQuotaExhausted}
                className="h-9 w-40 rounded-full border border-border/80 bg-muted/50 pr-3 pl-8 text-xs font-medium text-foreground transition-colors placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring tabular-nums sm:h-8 sm:w-44"
              />
            </div>

            {isPreferencesActive && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-medium text-foreground"
                data-testid="saved-preferences-badge"
              >
                <Sparkles className="size-3 text-accent" aria-hidden="true" />
                <span>Saved preferences applied</span>
              </span>
            )}

            {(effectiveCategory !== '' || budgetMax !== '') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="cursor-pointer rounded-xs px-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className="hidden items-center gap-1 text-[11px] text-muted-foreground lg:inline-flex"
              aria-hidden="true"
            >
              <CornerDownLeft className="size-3" />
              Enter
            </span>

            <span
              className={cn(
                'text-[11px] tabular-nums',
                message.length > 450
                  ? 'font-semibold text-negative'
                  : 'text-muted-foreground',
              )}
              aria-live="polite"
            >
              {message.length}/500
            </span>

            <Button
              type="button"
              size="sm"
              disabled={!canSubmit}
              onClick={handleSubmit}
              aria-label="Send message"
              className="size-9 rounded-full p-0 shadow-xs sm:size-8"
            >
              {isPending ? (
                <Sparkles className="size-4 animate-spin" />
              ) : (
                <ArrowUp className="size-4 stroke-[2.2]" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
