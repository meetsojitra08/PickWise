import { useMemo } from 'react';
import { ArrowRight, Columns3 } from 'lucide-react';
import { Link } from 'react-router';
import { AiMark } from '@/components/shared/VerdictPanel';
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
    <div className="flex flex-col pb-20 sm:pb-24">
      {/* 1. Editorial Split Hero + Signature Verdict Artifact */}
      <HeroSearchSection totalProductsCount={totalProductsCount} />

      {/* 2. Live Database Showcase Band */}
      <div className="border-y border-border/70 bg-muted/40 py-14 sm:py-18">
        <TopValuePicksSection />
      </div>

      {/* 3. Asymmetric Category Bento + Editorial Architecture */}
      <div className="mt-16 flex flex-col gap-16 sm:mt-20 sm:gap-20">
        <CategoryGridSection categories={categories} />

        <ArchitectureAndFlowSection />

        {/* 4. Signature Verdict-Styled Closing CTA */}
        <section
          aria-labelledby="cta-heading"
          className="mx-auto w-full max-w-7xl px-4 sm:px-6"
        >
          <div className="flex flex-col justify-between gap-6 rounded-surface border-y border-r border-l-4 border-border border-l-accent bg-verdict-surface p-6 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                <AiMark className="size-3.5 text-accent" />
                <span>Free to explore · No sign-up required</span>
              </div>
              <h2
                id="cta-heading"
                className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Ready to pick with the numbers on your side?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Filter audited hardware specs, track 180-day price history, and
                compare up to 4 finalists side by side.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-control">
                <Link to="/products">
                  Explore Catalog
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
                  <Columns3 className="size-4" aria-hidden="true" />
                  Compare Matrix
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
