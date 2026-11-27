import { useState } from 'react';
import { ArrowRight, Columns3, Search } from 'lucide-react';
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
      className="border-b border-border/50 bg-background pt-10 pb-14 sm:pt-14 sm:pb-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground">
            <span className="size-2 shrink-0 rounded-full bg-positive" />
            <span className="font-semibold text-primary">
              Database-grounded AI
            </span>
            <span className="text-muted-foreground" aria-hidden="true">
              ·
            </span>
            <span className="text-muted-foreground">
              Structured specs &amp; zero sponsored placements
            </span>
          </div>

          <h1
            id="hero-heading"
            className="mt-6 max-w-4xl font-heading text-3xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            Compare specs, skip the guesswork.
          </h1>

          <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Compare {catalogCountLabel} audited devices across standardized
            specs, transparent Value Scores, and budget-grounded AI verdicts
            with honest trade-offs.
          </p>

          {/* Assistant & Catalog Command Search Bar */}
          <div className="mt-8 w-full max-w-2xl">
            <form
              onSubmit={handleAssistantSubmit}
              action="/assistant"
              method="get"
              role="search"
              aria-label="Shopping assistant search"
              className="relative flex flex-col items-stretch gap-2 rounded-surface border border-border bg-card p-2 shadow-float transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 sm:flex-row sm:items-center sm:gap-0 sm:p-1.5"
            >
              <div className="flex min-w-0 flex-1 items-center">
                <AiMark className="ml-2.5 size-5 shrink-0 text-accent sm:ml-3.5" />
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
                  className="h-12 min-w-0 flex-1 border-0 bg-transparent text-base shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
                />
              </div>
              <div className="flex items-center justify-end gap-1.5 sm:pr-1">
                <Button
                  type="button"
                  onClick={handleCatalogSearch}
                  variant="ghost"
                  size="sm"
                  className="min-h-11 gap-1.5 rounded-control text-xs text-muted-foreground hover:text-foreground sm:min-h-9"
                  title="Search catalog by keyword"
                >
                  <Search className="size-3.5" aria-hidden="true" />
                  Catalog
                </Button>
                <Button
                  type="submit"
                  size="default"
                  className="min-h-11 flex-1 gap-2 rounded-control sm:min-h-10 sm:flex-initial"
                >
                  <AiMark className="size-4 text-accent dark:text-primary-foreground" />
                  <span>Ask Assistant</span>
                  <ArrowRight
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </Button>
              </div>
            </form>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Try asking:</span>
              {STARTER_PROMPT_SUGGESTIONS.map((prompt) => (
                <button
                  key={prompt.text}
                  type="button"
                  onClick={() => navigate(buildAssistantPromptUrl(prompt))}
                  className="cursor-pointer rounded-full border border-border/80 bg-card px-3 py-1 transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                >
                  {prompt.text}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="rounded-control">
              <Link to="/products">
                Browse {catalogCountLabel} products
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-control"
            >
              <Link to="/compare">
                <Columns3
                  className="size-4 text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                Compare finalists
              </Link>
            </Button>
          </div>
        </div>

        <VerdictShowcase />
      </div>
    </section>
  );
}
