'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from './StoreProvider';
import { SafeImage } from './SafeImage';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import type { ImageKey } from '@/lib/types';

interface ProductDetailClientProps {
  slug: string;
}

export function ProductDetailClient({ slug }: ProductDetailClientProps) {
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    addProductReview,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || products[0],
    [products, slug]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id || ''
  );
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'profile' | 'description' | 'reviews'>(
    'profile'
  );

  // Review form state
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('Verified Decant Buyer');

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-surface text-on-surface">
        <SiteHeader mobileBackHref="/shop" />
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-16 text-center">
          <h1 className="font-headline text-[36px] text-on-surface">
            Fragrance Not Found
          </h1>
          <Link
            href="/shop"
            className="mt-6 inline-block px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest"
          >
            Return to Catalogue
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];

  const galleryKeys: ImageKey[] = product.customImageUrl
    ? product.galleryKeys?.length
      ? product.galleryKeys
      : [product.imageKey]
    : ['image_unavailable'];

  const activeImageKey = galleryKeys[selectedGalleryIdx] || product.imageKey;
  const saved = isInWishlist(product.id);

  const similarFragrances = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      showToast('Please complete both review title and notes');
      return;
    }
    addProductReview(product.id, {
      authorLabel: reviewAuthor,
      rating: 5,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setReviewTitle('');
    setReviewComment('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader mobileBackHref="/shop" />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-6 md:py-12">
        {/* Desktop Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="hidden md:flex items-center gap-2 font-body text-[13px] text-muted-text mb-6"
        >
          <Link href="/shop" className="hover:text-on-surface">
            Shop All
          </Link>
          <span>/</span>
          <Link
            href={`/shop?brand=${encodeURIComponent(product.brand)}`}
            className="hover:text-on-surface"
          >
            {product.brand}
          </Link>
          <span>/</span>
          <span className="text-on-surface">{product.name}</span>
        </nav>

        {/* Two-Column Product Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start pb-10 md:pb-16 border-b border-outline-variant">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="aspect-[4/5] bg-surface-container border border-outline-variant rounded-xs overflow-hidden relative">
              <SafeImage
                imageKey={product.customImageUrl ? activeImageKey : 'image_unavailable'}
                customUrl={
                  selectedGalleryIdx === 0 ? product.customImageUrl : undefined
                }
                alt={
                  product.customImageUrl
                    ? `Original ${product.brand} ${product.name} bottle`
                    : `Verified product photo pending for ${product.brand} ${product.name}`
                }
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            {activeVariant?.sizeCategory !== 'Full Bottle' &&
              product.customImageUrl && (
                <p className="font-body text-[11px] leading-[16px] text-muted-text">
                  Original bottle shown for fragrance identification; decant packaging is separate.
                </p>
              )}

            <div className="hidden md:grid grid-cols-4 gap-4">
              {galleryKeys.slice(0, 4).map((gKey, idx) => {
                const isSelected = selectedGalleryIdx === idx;
                return (
                  <button
                    key={`${gKey}-${idx}`}
                    type="button"
                    onClick={() => setSelectedGalleryIdx(idx)}
                    aria-label={`View angle ${idx + 1}`}
                    className={`aspect-square rounded-xs overflow-hidden bg-surface-container relative transition-colors ${
                      isSelected
                        ? 'border-2 border-primary'
                        : 'border border-outline-variant hover:border-primary'
                    }`}
                  >
                    <SafeImage
                      imageKey={product.customImageUrl ? gKey : 'image_unavailable'}
                      customUrl={idx === 0 ? product.customImageUrl : undefined}
                      alt={`${product.name} view ${idx + 1}`}
                      sizes="140px"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Product Details & Controls */}
          <div className="lg:col-span-6 flex flex-col gap-5 md:gap-6 lg:pl-4">
            <div className="border-b border-outline-variant pb-4">
              <p className="font-body text-[11px] md:text-[12px] font-semibold uppercase tracking-widest text-accent-deep">
                {product.brand} · {product.origin}
              </p>
              <h1 className="font-headline text-[26px] leading-[32px] md:text-[48px] md:leading-[54px] font-medium tracking-[-0.5px] text-on-surface mt-1">
                {product.name}
              </h1>
              <p className="font-body text-[13px] md:text-[14px] text-muted-text mt-1 md:mt-2">
                {product.accordSummary} · {product.concentration}
              </p>
              <div className="flex items-center justify-between md:justify-start gap-4 mt-3 md:mt-4">
                <span className="font-mono text-[22px] md:text-[28px] leading-[34px] font-semibold text-on-surface tabular-nums">
                  ${(activeVariant?.price ?? 0).toFixed(2)}
                </span>
                {activeVariant && activeVariant.stock > 5 ? (
                  <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-success">
                    In Stock — Ready to Ship
                  </span>
                ) : activeVariant && activeVariant.stock > 0 ? (
                  <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-warning">
                    Low Stock ({activeVariant.stock} remaining)
                  </span>
                ) : (
                  <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-error">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            <p className="hidden md:block font-body text-[16px] leading-[26px] text-on-surface max-w-prose">
              {product.description}
            </p>

            {/* Size Selector (Placed above notes on mobile to mirror Product_Details__Mobile_.html) */}
            <div className="flex flex-col gap-2 order-1 md:order-2">
              <div className="flex items-center justify-between">
                <span className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface">
                  Select Size
                </span>
                <span className="font-body text-[13px] text-muted-text">
                  Decants &amp; Full Bottle
                </span>
              </div>
              <div className="grid grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`py-2.5 md:py-3 px-2 rounded-xs font-mono text-[12px] md:text-[13px] tabular-nums transition-colors ${
                        selected
                          ? 'bg-primary text-on-primary border border-primary'
                          : 'bg-surface-bright text-on-surface border border-outline-variant hover:border-primary'
                      }`}
                    >
                      <span className="md:hidden">{variant.sizeCategory}</span>
                      <span className="hidden md:inline">{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Add to Cart + Wishlist */}
            <div className="flex items-center gap-2 md:gap-4 pt-1 order-2 md:order-3">
              <div className="hidden md:flex items-center border border-outline-variant bg-surface-bright rounded-xs h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center text-on-surface hover:bg-surface-container"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono text-[14px] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center text-on-surface hover:bg-surface-container"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!activeVariant || activeVariant.stock === 0}
                onClick={() => addToCart(product.id, activeVariant?.id, quantity)}
                className="flex-1 h-12 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section disabled:opacity-50 transition-colors duration-150 flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id, activeVariant?.id)}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                className="w-12 h-12 border border-outline-variant bg-surface-bright rounded-xs flex items-center justify-center text-on-surface hover:border-primary transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${saved ? 'text-accent-deep' : 'text-on-surface'}`}
                  strokeWidth={1.75}
                  fill={saved ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            {/* Olfactory Notes Pyramid */}
            <div className="bg-surface-container border border-outline-variant rounded-sm p-4 md:p-6 flex flex-col gap-3 order-3 md:order-1">
              <h2 className="font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface">
                Olfactory Notes Pyramid
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4 pt-1">
                <div>
                  <p className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Top Notes
                  </p>
                  <p className="font-body text-[13px] text-on-surface mt-0.5 md:mt-1">
                    {product.topNotes}
                  </p>
                </div>
                <div>
                  <p className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Heart Notes
                  </p>
                  <p className="font-body text-[13px] text-on-surface mt-0.5 md:mt-1">
                    {product.heartNotes}
                  </p>
                </div>
                <div>
                  <p className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                    Base Notes
                  </p>
                  <p className="font-body text-[13px] text-on-surface mt-0.5 md:mt-1">
                    {product.baseNotes}
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile Fragrance Story */}
            <div className="md:hidden flex flex-col gap-1 pt-2 order-4">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                Fragrance Story
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-muted-text">
                {product.description}
              </p>
            </div>
          </div>
        </section>

        {/* Below: Tabs for Profile, Description, Reviews */}
        <section className="py-10 md:py-12 border-b border-outline-variant">
          <div
            role="tablist"
            aria-label="Product information"
            className="flex items-center gap-6 md:gap-8 border-b border-outline-variant overflow-x-auto"
          >
            <button
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => setActiveTab('profile')}
              className={`pb-3 border-b-2 font-body text-[13px] font-bold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'profile'
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-muted-text hover:text-on-surface'
              }`}
            >
              Fragrance Profile
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'description'}
              onClick={() => setActiveTab('description')}
              className={`pb-3 border-b-2 font-body text-[13px] font-bold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'description'
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-muted-text hover:text-on-surface'
              }`}
            >
              Description
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 border-b-2 font-body text-[13px] font-bold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'reviews'
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-muted-text hover:text-on-surface'
              }`}
            >
              Reviews ({product.reviews.length})
            </button>
          </div>

          {activeTab === 'profile' && (
            <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <div className="bg-surface-bright border border-outline-variant p-4 md:p-5 rounded-xs">
                <p className="font-body text-[11px] font-semibold uppercase text-muted-text">
                  Longevity
                </p>
                <p className="font-headline text-[22px] font-semibold text-on-surface mt-1">
                  {product.longevity}
                </p>
              </div>
              <div className="bg-surface-bright border border-outline-variant p-4 md:p-5 rounded-xs">
                <p className="font-body text-[11px] font-semibold uppercase text-muted-text">
                  Sillage
                </p>
                <p className="font-headline text-[22px] font-semibold text-on-surface mt-1">
                  {product.sillage}
                </p>
              </div>
              <div className="bg-surface-bright border border-outline-variant p-4 md:p-5 rounded-xs">
                <p className="font-body text-[11px] font-semibold uppercase text-muted-text">
                  Season
                </p>
                <p className="font-headline text-[22px] font-semibold text-on-surface mt-1">
                  {product.season}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'description' && (
            <div className="pt-6 max-w-prose font-body text-[16px] leading-[26px] text-on-surface">
              {product.editorialStory}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="pt-6 flex flex-col gap-6">
              {product.reviews.length === 0 ? (
                <p className="font-body text-[14px] text-muted-text">
                  No collector reviews yet. Share your impression below.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {product.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="bg-surface-bright border border-outline-variant p-6 rounded-xs"
                    >
                      <p className="font-body text-[11px] font-semibold uppercase text-accent-deep">
                        {rev.authorLabel} · {rev.rating}/5
                      </p>
                      <h3 className="font-headline text-[22px] font-semibold text-on-surface mt-1">
                        {rev.title}
                      </h3>
                      <p className="font-body text-[14px] leading-[22px] text-muted-text mt-2">
                        {rev.comment}
                      </p>
                    </article>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleReviewSubmit}
                className="bg-surface-container border border-outline-variant rounded-sm p-6 max-w-2xl flex flex-col gap-4"
              >
                <h3 className="font-headline text-[20px] font-semibold text-on-surface">
                  Leave a Collector Note
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline (e.g. Rich saffron dry-down)"
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary"
                  />
                  <select
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option>Verified Decant Buyer</option>
                    <option>Verified Full Bottle Buyer</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how this fragrance wears on your skin..."
                  className="px-3.5 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="self-start px-5 py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-bold uppercase tracking-widest hover:bg-dark-section"
                >
                  Publish Review
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Similar Fragrances */}
        <section className="pt-10 md:pt-12">
          <h2 className="font-headline text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] font-semibold text-on-surface mb-6">
            Similar Fragrances
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {similarFragrances.map((sim) => {
              const lowest = Math.min(...sim.variants.map((v) => v.price));
              return (
                <Link
                  key={sim.id}
                  href={`/products/${sim.slug}`}
                  className="group bg-surface-bright border border-outline-variant rounded-sm overflow-hidden hover:border-primary transition-colors"
                >
                  <div className="aspect-[4/5] bg-surface-container relative">
                    <SafeImage
                      imageKey={sim.customImageUrl ? sim.imageKey : 'image_unavailable'}
                      customUrl={sim.customImageUrl}
                      alt={sim.name}
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  </div>
                  <div className="p-3 md:p-4">
                    <p className="font-body text-[11px] font-semibold uppercase text-muted-text">
                      {sim.brand}
                    </p>
                    <h3 className="font-headline text-[18px] font-semibold text-on-surface group-hover:text-accent-deep mt-0.5">
                      {sim.name}
                    </h3>
                    <p className="font-mono text-[13px] font-medium text-on-surface mt-1 tabular-nums">
                      From ${lowest.toFixed(2)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
