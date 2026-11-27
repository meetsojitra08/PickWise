import {
  ArrowRight,
  ArrowUpRight,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  Smartphone,
  Watch,
} from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { CatalogCategory } from '@/features/catalog/types/catalog-api';
import { cn } from '@/lib/utils';

interface CategoryTileMeta {
  title: string;
  slug: string;
  description: string;
  icon: typeof Laptop;
  specs: string;
  featured?: boolean;
}

const CATEGORY_TILES: readonly CategoryTileMeta[] = [
  {
    title: 'Laptops',
    slug: 'laptops',
    description:
      'Creator ultrabooks, developer workstations, and long-endurance portables.',
    icon: Laptop,
    specs: 'Unified RAM · Display nits · Weight · Battery Wh',
    featured: true,
  },
  {
    title: 'Smartphones',
    slug: 'smartphones',
    description:
      'Camera flagships, compact daily drivers, and battery endurance leaders.',
    icon: Smartphone,
    specs: 'SoC tier · Periscope zoom · LTPO AMOLED · Charging W',
    featured: true,
  },
  {
    title: 'Headphones & Audio',
    slug: 'headphones',
    description: 'Studio ANC over-ears and low-latency wireless earbuds.',
    icon: Headphones,
    specs: 'ANC · Codec · Battery hrs',
  },
  {
    title: 'Monitors & Displays',
    slug: 'monitors',
    description: 'Calibrated 4K creator panels and high-refresh OLEDs.',
    icon: Monitor,
    specs: 'DCI-P3 · Refresh Hz · USB-C PD',
  },
  {
    title: 'Mechanical Keyboards',
    slug: 'keyboards',
    description: 'Hot-swappable QMK/VIA boards for coding and typing.',
    icon: Keyboard,
    specs: 'Gasket · Tri-mode · Layout',
  },
  {
    title: 'Smartwatches & Gear',
    slug: 'smartwatches',
    description: 'Dual-frequency GPS trackers and health-sensor wearables.',
    icon: Watch,
    specs: 'Dual-GPS · Sensors · Days',
  },
];

interface CategoryGridSectionProps {
  categories?: CatalogCategory[];
}

export function CategoryGridSection({ categories }: CategoryGridSectionProps) {
  const countsBySlug = new Map<string, number>();
  for (const cat of categories ?? []) {
    if (typeof cat.products_count === 'number') {
      countsBySlug.set(cat.slug, cat.products_count);
    }
  }

  return (
    <section
      aria-labelledby="categories-heading"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2
            id="categories-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Browse by hardware category
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground sm:text-base">
            Normalized specification schemas for apples-to-apples filtering and
            comparison.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="rounded-control">
          <Link to="/products">
            View full catalog
            <ArrowRight
              className="size-3.5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>

      {/* Asymmetric 12-col Bento: 2 Featured Wide Cards + 4 Compact Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {CATEGORY_TILES.map((cat) => {
          const Icon = cat.icon;
          const liveCount = countsBySlug.get(cat.slug);
          const badgeLabel =
            liveCount !== undefined
              ? `${liveCount} ${liveCount === 1 ? 'model' : 'models'}`
              : 'Audited';

          return (
            <div
              key={cat.slug}
              className={cn(
                'group relative flex flex-col justify-between rounded-card border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-float focus-within:ring-2 focus-within:ring-ring',
                cat.featured ? 'lg:col-span-6 sm:p-6' : 'lg:col-span-3',
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex size-10 items-center justify-center rounded-control bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon
                      className="size-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                  <Badge variant="outline" className="text-xs font-normal">
                    {badgeLabel}
                  </Badge>
                </div>

                <h3 className="mt-4 font-heading text-lg font-bold text-foreground">
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="inline-flex items-center gap-1.5 outline-none after:absolute after:inset-0 group-hover:text-primary"
                  >
                    <span>{cat.title}</span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 border-t border-border/60 pt-3 font-mono text-[11px] text-muted-foreground">
                {cat.specs}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
