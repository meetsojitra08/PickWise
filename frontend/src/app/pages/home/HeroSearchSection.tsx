import { useState } from 'react';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  STARTER_PROMPT_SUGGESTIONS,
  buildAssistantPromptUrl,
} from '@/features/assistant/lib/assistant-prompts';
import { VerdictShowcase } from './VerdictShowcase';

interface HeroSearchSectionProps {
  totalProductsCount: number | null;
}

export function HeroSearchSection({
  totalProductsCount,
}: HeroSearchSectionProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const catalogCountLabel =
    totalProductsCount && totalProductsCount > 0
      ? `${totalProductsCount}`
      : '60+';

  const handleAssistantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/assistant?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/assistant');
    }
  };

  const handleCatalogSearch = () => {
    const query = searchQuery.trim();
    if (query) {
      navigate(`/products?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/products');
    }
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="bg-background pt-8 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline + Command Search */}
          <div className="min-w-0 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <AiMark className="size-3.5 text-accent" />
              <span>Hardware Intelligence · Grounded AI Verdicts</span>
            </div>

            <h1
              id="hero-heading"
              className="mt-5 font-heading text-4xl leading-[1.06] font-bold tracking-tight text-foreground sm:text-5xl xl:text-6xl"
            >
              Compare specs, skip the guesswork.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Search {catalogCountLabel} audited devices, compare hardware
              matrices side by side, and get budget-capped AI verdicts backed by
              real specifications.
            </p>

            {/* Command Search Bar */}
            <div className="mt-7 max-w-2xl">
              <form
                onSubmit={handleAssistantSubmit}
                action="/assistant"
                method="get"
                role="search"
                aria-label="Shopping assistant search"
                className="flex flex-col items-stretch gap-2 rounded-surface border border-border bg-card p-2 shadow-float transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/20 sm:flex-row sm:items-center sm:gap-1 sm:p-1.5"
              >
                <div className="flex min-w-0 flex-1 items-center">
                  <AiMark className="ml-2.5 size-4 shrink-0 text-accent sm:ml-3" />
                  <label htmlFor="home-search" className="sr-only">
                    Search with shopping assistant
                  </label>
                  <Input
                    id="home-search"
                    type="search"
                    name="q"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="What are you shopping for, and what's your budget?"
                    className="h-11 min-w-0 flex-1 border-0 bg-transparent text-sm shadow-none placeholder:text-muted-foreground focus-visible:ring-0 sm:text-base"
                  />
                </div>
                <div className="flex items-center justify-end gap-1.5 sm:pr-0.5">
                  <Button
                    type="button"
                    onClick={handleCatalogSearch}
                    variant="ghost"
                    size="sm"
                    className="min-h-10 gap-1.5 rounded-control text-xs text-muted-foreground hover:text-foreground sm:min-h-9"
                    title="Search catalog by keyword"
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    Catalog
                  </Button>
                  <Button
                    type="submit"
                    size="default"
                    className="min-h-10 flex-1 gap-2 rounded-control sm:flex-initial"
                  >
                    <span>Ask Assistant</span>
                    <ArrowRight
                      className="size-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </form>

              {/* Starter Prompts */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Try:</span>
                {STARTER_PROMPT_SUGGESTIONS.map((prompt) => (
                  <button
                    key={prompt.text}
                    type="button"
                    onClick={() => navigate(buildAssistantPromptUrl(prompt))}
                    className="cursor-pointer rounded-full border border-border/80 bg-card px-3 py-1 text-left transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                  >
                    {prompt.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Quiet Action Links + Trust Strip */}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:text-sm">
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Browse {catalogCountLabel} products
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/compare"
                className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Compare finalists
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle2
                  className="size-3.5 text-positive"
                  aria-hidden="true"
                />
                Zero sponsored ranks
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Signature Verdict Artifact */}
          <div className="min-w-0 lg:col-span-5">
            <VerdictShowcase />
          </div>
        </div>
      </div>
    </section>
  );
}
