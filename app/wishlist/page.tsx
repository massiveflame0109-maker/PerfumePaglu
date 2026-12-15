'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SafeImage } from '@/components/SafeImage';

export default function WishlistPage() {
  const { products, wishlist, removeFromWishlist, addToCart } = useStore();

  const savedEntries = wishlist
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === entry.variantId) ||
        product.variants[0];
      return {
        product,
        variant,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="border-b border-outline-variant pb-6 mb-8 flex items-baseline justify-between">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Saved Collection
            </p>
            <h1 className="font-headline text-[32px] md:text-[48px] leading-[38px] md:leading-[54px] font-medium tracking-[-0.5px] text-on-surface mt-1">
              Your Wishlist
            </h1>
          </div>
          <span className="font-body text-[14px] text-muted-text tabular-nums">
            {savedEntries.length} {savedEntries.length === 1 ? 'Fragrance' : 'Fragrances'} Saved
          </span>
        </div>

        {savedEntries.length === 0 ? (
          <div className="bg-surface-bright border border-outline-variant rounded-sm p-12 text-center flex flex-col items-center gap-4">
            <h2 className="font-headline text-[26px] font-semibold text-on-surface">
              Your wishlist is empty
            </h2>
            <p className="font-body text-[14px] text-muted-text max-w-md">
              Save Arabian flacons and discovery decants as you explore the catalogue.
            </p>
            <Link
              href="/shop"
              className="mt-2 px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section"
            >
              Explore Fragrances
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {savedEntries.map(({ product, variant }) => (
              <article
                key={product.id}
                className="bg-surface-bright border border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/5] bg-surface-container relative overflow-hidden">
                  <Link href={`/products/${product.slug}`} className="block w-full h-full">
                    <SafeImage
                      imageKey={product.imageKey}
                      customUrl={product.customImageUrl}
                      alt={`${product.brand} ${product.name}`}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-bright border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 flex flex-col gap-2">
                  <div>
                    <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-muted-text">
                      {product.brand}
                    </p>
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-headline text-[22px] font-semibold text-on-surface hover:text-accent-deep"
                    >
                      {product.name}
                    </Link>
                    <p className="font-mono text-[13px] font-medium text-on-surface mt-1 tabular-nums">
                      {variant?.label} · ${(variant?.price ?? 0).toFixed(2)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product.id, variant?.id, 1);
                      removeFromWishlist(product.id);
                    }}
                    className="w-full py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest hover:bg-dark-section transition-colors"
                  >
                    Move to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
