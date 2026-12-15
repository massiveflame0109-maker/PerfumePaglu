'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { FragranceProduct } from '@/lib/types';
import { SafeImage } from './SafeImage';
import { useStore } from './StoreProvider';

interface ProductCardProps {
  product: FragranceProduct;
  compactMobile?: boolean;
}

export function ProductCard({ product, compactMobile = false }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const saved = isInWishlist(product.id);
  const lowestPrice = Math.min(...product.variants.map((v) => v.price));
  const defaultVariant = product.variants[0];

  const minSizeLabel = product.variants[0]?.sizeCategory || '5ml';
  const maxSizeLabel =
    product.variants[product.variants.length - 1]?.label.includes('75ml')
      ? '75ml'
      : '100ml';

  return (
    <article className="group bg-surface-bright border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between h-full transition-transform duration-150 hover:-translate-y-0.5">
      <div
        className={`${
          compactMobile ? 'aspect-[3/4] md:aspect-[4/5]' : 'aspect-[4/5]'
        } bg-surface-container relative overflow-hidden`}
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative block w-full h-full"
        >
          <SafeImage
            imageKey={product.customImageUrl ? product.imageKey : 'image_unavailable'}
            customUrl={product.customImageUrl}
            alt={
              product.customImageUrl
                ? `Original ${product.brand} ${product.name} bottle`
                : `Verified product photo pending for ${product.brand} ${product.name}`
            }
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, defaultVariant?.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2.5 right-2.5 md:top-3 md:right-3 w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-bright border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary transition-colors duration-150"
        >
          <Heart
            className={`w-4 h-4 ${saved ? 'text-accent-deep' : 'text-on-surface'}`}
            strokeWidth={1.75}
            fill={saved ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="p-3 md:p-4 flex flex-col gap-1 flex-1 justify-between">
        <Link href={`/products/${product.slug}`} className="block">
          <p className="font-body text-[11px] leading-[14px] font-semibold uppercase tracking-widest text-muted-text">
            {product.brand}
          </p>
          <h3 className="font-headline text-[16px] md:text-[22px] leading-[22px] md:leading-[28px] font-semibold text-on-surface mt-0.5 group-hover:text-accent-deep transition-colors">
            {product.name}
          </h3>
          <p className="font-body text-[13px] leading-[19px] text-muted-text mt-1">
            {product.accordSummary} · {minSizeLabel} – {maxSizeLabel}
          </p>
        </Link>

        <div className="pt-2 md:pt-3 mt-2 md:mt-3 border-t border-outline-variant flex items-center justify-between gap-2">
          <span className="font-mono text-[13px] leading-[18px] font-medium text-on-surface tabular-nums">
            From ${lowestPrice.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => addToCart(product.id, defaultVariant?.id, 1)}
            className="px-2.5 md:px-3 py-1.5 bg-primary text-on-primary rounded-xs font-body text-[11px] leading-[14px] font-semibold uppercase tracking-wider hover:bg-dark-section transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Quick Add
          </button>
        </div>
      </div>
    </article>
  );
}
