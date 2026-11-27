import { useMemo } from 'react';
import { ArrowRight, Columns3 } from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCatalogCategories } from '@/features/catalog/hooks/use-catalog-data';
import { ArchitectureAndFlowSection } from './home/ArchitectureAndFlowSection';
import { CategoryGridSection } from './home/CategoryGridSection';
import { HeroSearchSection } from './home/HeroSearchSection';
import { TopValuePicksSection } from './home/TopValuePicksSection';

export function HomePage() {
  const categoriesQuery = useCatalogCategories();
  const categories = categoriesQuery.data?.data;

  const totalProductsCount = useMemo(() => {
    if (!categories || categories.length === 0) {
      return null;
    }
    const sum = categories.reduce(
      (acc, cat) => acc + (cat.products_count ?? 0),
      0,
    );
    return sum > 0 ? sum : null;
  }, [categories]);

  return (
    <div className="flex flex-col gap-16 pb-20 sm:gap-24 sm:pb-28">
      <HeroSearchSection totalProductsCount={totalProductsCount} />

      <TopValuePicksSection />

      <CategoryGridSection categories={categories} />

      <ArchitectureAndFlowSection />

      {/* Focused Closing CTA */}
      <section
        aria-labelledby="cta-heading"
        className="mx-auto w-full max-w-7xl px-4 sm:px-6"
      >
        <div className="rounded-surface border border-border bg-card p-6 text-center shadow-xs sm:p-12">
          <Badge
            variant="outline"
            className="mb-4 gap-1.5 border-primary/30 bg-primary/5 text-primary"
          >
            <AiMark className="size-3.5 text-accent" />
            Free to explore · No sign-up required to search or compare
          </Badge>

          <h2
            id="cta-heading"
            className="mx-auto max-w-2xl font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Ready to compare finalists without the noise?
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
            Filter normalized hardware specs, inspect 180-day price history, and
            get budget-grounded AI verdicts in seconds.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="rounded-control">
              <Link to="/products">
                Browse Full Catalog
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
                Try Side-by-Side Compare
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="lg"
              className="rounded-control"
            >
              <Link to="/assistant">Ask the Assistant</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
