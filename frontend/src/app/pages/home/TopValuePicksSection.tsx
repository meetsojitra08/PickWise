import { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { ProductCard } from '@/components/shared/ProductCard';
import { ProductCardSkeleton } from '@/components/shared/ProductCardSkeleton';
import { Button } from '@/components/ui/button';
import { useCatalogProducts } from '@/features/catalog/hooks/use-catalog-data';
import type { ProductSummary } from '@/features/catalog/types/catalog';
import { useCompare } from '@/features/compare/hooks/use-compare';
import { useCompareToggle } from '@/features/compare/hooks/use-compare-toggle';
import {
  useWishlist,
  useWishlistToggle,
} from '@/features/wishlist/hooks/use-wishlist';
import { cn } from '@/lib/utils';

const SHOWCASE_TABS = [
  { id: 'all', label: 'All Picks' },
  { id: 'smartphones', label: 'Phones' },
  { id: 'laptops', label: 'Laptops' },
  { id: 'headphones', label: 'Audio' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'keyboards', label: 'Keyboards' },
  { id: 'smartwatches', label: 'Watches' },
] as const;

export function TopValuePicksSection() {
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [slowPendingTab, setSlowPendingTab] = useState<string | null>(null);

  const productsQuery = useCatalogProducts(
    {
      sort: 'value',
      per_page: '6',
      ...(activeCategoryTab !== 'all' ? { category: activeCategoryTab } : {}),
    },
    `home-top-value-${activeCategoryTab}`,
  );

  useEffect(() => {
    if (!productsQuery.isPending) {
      return;
    }

    const tabAtStart = activeCategoryTab;
    const timer = window.setTimeout(() => {
      setSlowPendingTab(tabAtStart);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [productsQuery.isPending, activeCategoryTab]);

  const showColdStartHint =
    productsQuery.isPending && slowPendingTab === activeCategoryTab;

  const wishlist = useWishlist();
  const { toggle: toggleWishlist, isToggling } = useWishlistToggle();
  const compare = useCompare();
  const { toggle: toggleCompare } = useCompareToggle();

  const showcaseProducts = productsQuery.data?.data.slice(0, 3) ?? [];

  return (
    <section
      aria-labelledby="top-value-heading"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6"
    >
      <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2
            id="top-value-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Top Value Picks right now
          </h2>
          <p className="mt-2 max-w-xl text-base text-muted-foreground">
            Live catalog devices ranked by Value Score — comparing hardware spec
            percentiles against market price percentiles.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter top value picks by category"
          className="flex w-full shrink-0 flex-wrap gap-1 rounded-card border border-border/80 bg-card p-1 lg:w-auto lg:rounded-full"
        >
          {SHOWCASE_TABS.map((tab) => {
            const isSelected = activeCategoryTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategoryTab(tab.id)}
                className={cn(
                  'min-h-10 flex-1 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-8 sm:flex-initial sm:py-1',
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        {productsQuery.isPending ? (
          <div className="space-y-4">
            {showColdStartHint && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-control border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground"
              >
                <Clock
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  Waking up the demo API server — initial load can take ~30
                  seconds on free hosting.
                </span>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          </div>
        ) : productsQuery.isError ? (
          <ErrorState
            variant="inline"
            title="Could not load live Value Picks"
            description="The demo API server may be waking up or temporarily unreachable. Retry to fetch live catalog data."
            retryLabel="Retry fetch"
            onRetry={() => {
              void productsQuery.refetch();
            }}
            actionLabel="Open Catalog"
            actionTo="/products"
          />
        ) : showcaseProducts.length === 0 ? (
          <div className="rounded-card border border-border/60 bg-card p-10 text-center text-sm text-muted-foreground">
            <p>No products found in this category right now.</p>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/products">Browse full catalog</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showcaseProducts.map((product: ProductSummary) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.savedIds.has(product.id)}
                wishlistPending={wishlist.isFetching || isToggling(product.id)}
                onWishlistToggle={(item) =>
                  toggleWishlist(item, !wishlist.savedIds.has(item.id))
                }
                isCompared={compare.selectedIds.has(product.id)}
                compareDisabled={compare.isFull}
                onCompareToggle={toggleCompare}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-center">
        <Button asChild variant="outline" size="lg" className="rounded-control">
          <Link
            to={
              activeCategoryTab === 'all'
                ? '/products?sort=value'
                : `/products?category=${activeCategoryTab}&sort=value`
            }
          >
            Explore all value-ranked products
            <ArrowRight
              className="size-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>
    </section>
  );
}
