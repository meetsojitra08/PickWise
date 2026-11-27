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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { CatalogCategory } from '@/features/catalog/types/catalog-api';
import { cn } from '@/lib/utils';

interface CategoryTileMeta {
  title: string;
  slug: string;
  description: string;
  icon: typeof Laptop;
  highlights: string[];
  sampleModels: string;
  featured?: boolean;
}

const CATEGORY_TILES: readonly CategoryTileMeta[] = [
  {
    title: 'Laptops',
    slug: 'laptops',
    description: 'Creator ultrabooks, dev powerhouses & portable benchmarks.',
    icon: Laptop,
    highlights: ['Apple M3 / M4 Pro', 'OLED 120Hz', 'Unified memory'],
    sampleModels: 'MacBook Air M3, Dell XPS 13, ThinkPad T14s, Zephyrus G14',
    featured: true,
  },
  {
    title: 'Smartphones',
    slug: 'smartphones',
    description:
      'Camera flagships, compact kings & battery endurance champions.',
    icon: Smartphone,
    highlights: ['5x Periscope Zoom', 'Dynamic AMOLED 2X', '5,500mAh silicon'],
    sampleModels: 'iPhone 16 Pro, Galaxy S24, Pixel 9 Pro, OnePlus 12R',
    featured: true,
  },
  {
    title: 'Headphones & Audio',
    slug: 'headphones',
    description: 'Studio-grade ANC cans & high-fidelity true wireless earbuds.',
    icon: Headphones,
    highlights: ['Dual-driver hybrid', 'Lossless LDAC', 'Long battery life'],
    sampleModels: 'Sony WH-1000XM5, AirPods Pro 2, Bose QuietComfort Ultra',
  },
  {
    title: 'Monitors & Displays',
    slug: 'monitors',
    description:
      'Color-accurate creator panels & ultra-fast OLED gaming displays.',
    icon: Monitor,
    highlights: ['4K IPS Black', '240Hz QD-OLED', '99% DCI-P3 calibrated'],
    sampleModels: 'LG UltraFine 27MD5KL, Dell UltraSharp U2724DE, BenQ PD2706U',
  },
  {
    title: 'Mechanical Keyboards',
    slug: 'keyboards',
    description: 'Hot-swappable custom boards with multi-device productivity.',
    icon: Keyboard,
    highlights: ['QMK/VIA open-source', 'Gasket mount', 'Tri-mode wireless'],
    sampleModels: 'Keychron Q1 Max, NuPhy Air75 V2, Keychron K2 Pro',
  },
  {
    title: 'Smartwatches & Gear',
    slug: 'smartwatches',
    description: 'Health diagnostic wearables, dual-engine chips & sports GPS.',
    icon: Watch,
    highlights: ['Dual-engine chips', 'Health sensors', 'Dual-frequency GPS'],
    sampleModels: 'Apple Watch Series 10, Galaxy Watch 7, OnePlus Watch 2R',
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
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Explore 6 hardware categories
          </h2>
          <p className="mt-2 max-w-xl text-base text-muted-foreground">
            Every category uses a normalized specification schema so devices can
            be filtered and compared apples-to-apples.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-control">
          <Link to="/products">
            View all products
            <ArrowRight
              className="size-4"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </Link>
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_TILES.map((cat) => {
          const Icon = cat.icon;
          const liveCount = countsBySlug.get(cat.slug);
          const badgeLabel =
            liveCount !== undefined
              ? `${liveCount} ${liveCount === 1 ? 'model' : 'models'}`
              : 'Audited specs';

          return (
            <Card
              key={cat.slug}
              className={cn(
                'group relative flex flex-col justify-between overflow-hidden rounded-card border-border/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-float focus-within:ring-2 focus-within:ring-ring',
                cat.featured && 'border-primary/30 bg-card',
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-control bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon
                      className="size-5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                  <Badge variant="outline" className="text-xs font-normal">
                    {badgeLabel}
                  </Badge>
                </div>
                <CardTitle className="pt-3">
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="inline-flex items-center gap-1.5 font-heading text-xl font-bold text-foreground outline-none after:absolute after:inset-0 group-hover:text-primary"
                  >
                    <span>{cat.title}</span>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </Link>
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {cat.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 pt-0">
                <div className="flex flex-wrap gap-1.5">
                  {cat.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center rounded-full bg-muted/60 px-2.5 py-0.5 text-xs text-muted-foreground"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <div className="border-t border-border/50 pt-3 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Models include:{' '}
                  </span>
                  <span>{cat.sampleModels}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
