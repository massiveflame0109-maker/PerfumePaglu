'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Droplets, Flame, Flower2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BRAND_HOUSES,
  FEATURED_CATEGORIES,
  OLFACTORY_NOTES,
} from '@/lib/catalog';
import { SafeImage } from './SafeImage';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ProductCard } from './ProductCard';
import { useStore } from './StoreProvider';

export function HomePageClient() {
  const { products, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const bestsellers = products.filter((p) => p.isBestseller).slice(0, 4);
  const displayBestsellers =
    bestsellers.length >= 4 ? bestsellers : products.slice(0, 4);

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 2);
  const displayNewArrivals =
    newArrivals.length >= 2 ? newArrivals : products.slice(4, 6);
  const heroProduct =
    products.find(
      (product) =>
        product.slug === 'khamrah-qahwa' && Boolean(product.customImageUrl)
    ) ?? products.find((product) => Boolean(product.customImageUrl));
  const heroImageAlt = heroProduct
    ? `${heroProduct.brand} ${heroProduct.name} original bottle`
    : 'Sculpted Middle Eastern amber glass perfume flacons on warm travertine stone';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Subscribed to The Discovery Dispatch');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-outline-variant bg-surface">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8 py-6 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
            {/* Mobile Hero Image First, Desktop Right */}
            <div className="lg:hidden">
              <div className="aspect-[4/3] bg-surface-container border border-outline-variant rounded-xs overflow-hidden relative">
                <SafeImage
                  imageKey={heroProduct?.imageKey ?? 'image_unavailable'}
                  customUrl={heroProduct?.customImageUrl}
                  alt={heroProduct ? heroImageAlt : 'Verified product photography pending'}
                  priority
                  sizes="100vw"
                />
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col gap-3 md:gap-6"
            >
              <p className="font-body text-[11px] md:text-[12px] leading-[16px] font-semibold uppercase tracking-widest text-accent-deep">
                Curated Arabian Perfumery
              </p>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[64px] md:leading-[68px] font-medium tracking-[-0.5px] md:tracking-[-1px] text-on-surface text-balance">
                Find Your Next Obsession.
              </h1>
              <p className="font-body text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] text-muted-text max-w-md text-pretty">
                Explore extraordinary Middle Eastern fragrances, one discovery at a time.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-4 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-primary text-on-primary rounded-xs uppercase tracking-widest transition-colors duration-150 hover:bg-dark-section font-body text-[13px] font-bold whitespace-nowrap shrink-0"
                >
                  Explore Fragrances
                </Link>
                <a
                  href="#decants"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-transparent text-on-surface border border-primary rounded-xs uppercase tracking-widest transition-colors duration-150 hover:bg-surface-container font-body text-[13px] font-bold whitespace-nowrap shrink-0"
                >
                  Discover Decants
                </a>
              </div>
            </motion.div>

            <div className="hidden lg:block lg:col-span-7">
              <div className="aspect-[16/10] bg-surface-container border border-outline-variant rounded-xs overflow-hidden relative">
                <SafeImage
                  imageKey={heroProduct?.imageKey ?? 'image_unavailable'}
                  customUrl={heroProduct?.customImageUrl}
                  alt={heroProduct ? heroImageAlt : 'Verified product photography pending'}
                  priority
                  sizes="60vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 1. Featured Categories */}
        <section id="collections" className="py-8 md:py-16 border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8">
            <div className="flex items-end justify-between mb-4 md:mb-8">
              <div>
                <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-semibold text-on-surface">
                  Featured Categories
                </h2>
                <p className="hidden md:block font-body text-[14px] leading-[22px] text-muted-text mt-1">
                  Olfactory signatures curated across heritage houses and modern ateliers.
                </p>
              </div>
              <Link
                href="/shop"
                className="hidden md:inline-block font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface border-b border-primary pb-1 hover:text-accent-deep whitespace-nowrap shrink-0"
              >
                View All Collections
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-6">
              {FEATURED_CATEGORIES.map((cat) => (
                <Link
                  key={cat.title}
                  href={`/shop?family=${encodeURIComponent(cat.familyFilter)}`}
                  className="group bg-surface-bright border border-outline-variant rounded-sm p-4 md:p-6 flex flex-col gap-1 md:gap-2 hover:border-primary transition-colors duration-150"
                >
                  <span className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
                    <span className="md:hidden">{cat.mobileKicker}</span>
                    <span className="hidden md:inline">{cat.kicker}</span>
                  </span>
                  <h3 className="font-headline text-[18px] md:text-[22px] leading-[24px] md:leading-[28px] font-semibold text-on-surface group-hover:text-accent-deep transition-colors">
                    <span className="md:hidden">{cat.mobileTitle}</span>
                    <span className="hidden md:inline">{cat.title}</span>
                  </h3>
                  <p className="hidden md:block font-body text-[13px] leading-[19px] text-muted-text">
                    {cat.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Bestselling Fragrances */}
        <section id="bestsellers" className="py-8 md:py-16 border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8">
            <div className="flex items-baseline md:items-end justify-between mb-4 md:mb-8">
              <div>
                <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-semibold text-on-surface">
                  <span className="md:hidden">Bestsellers</span>
                  <span className="hidden md:inline">Bestselling Fragrances</span>
                </h2>
                <p className="hidden md:block font-body text-[14px] leading-[22px] text-muted-text mt-1">
                  Most-requested full bottles and discovery decants this season.
                </p>
              </div>
              <Link
                href="/shop"
                className="font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface border-b border-primary pb-0.5 md:pb-1 hover:text-accent-deep whitespace-nowrap shrink-0"
              >
                Shop All
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-stretch">
              {displayBestsellers.map((product) => (
                <ProductCard key={product.id} product={product} compactMobile />
              ))}
            </div>
          </div>
        </section>

        {/* 3. Shop by Brand */}
        <section id="brands" className="py-12 md:py-16 bg-surface-container border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8">
            <div className="flex items-end justify-between mb-6 md:mb-8">
              <div>
                <h2 className="font-headline text-[26px] md:text-[36px] leading-[32px] md:leading-[42px] font-semibold text-on-surface">
                  Shop by Brand
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-muted-text mt-1">
                  Distinguished Middle Eastern houses from Oman, Dubai, and Riyadh.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
              {BRAND_HOUSES.map((house) => (
                <Link
                  key={house.name}
                  href={`/shop?brand=${encodeURIComponent(house.name)}`}
                  className="bg-surface-bright border border-outline-variant rounded-sm p-5 md:p-6 text-center hover:border-primary transition-colors duration-150"
                >
                  <p className="font-headline text-[20px] md:text-[22px] leading-[28px] font-semibold text-on-surface">
                    {house.name}
                  </p>
                  <p className="font-body text-[13px] text-muted-text mt-1">
                    {house.origin}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Decant Discovery Section */}
        <section id="decants" className="py-8 md:py-16 bg-surface-container md:bg-surface border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="aspect-[4/3] bg-surface-bright md:bg-surface-container border border-outline-variant rounded-xs overflow-hidden relative">
                <SafeImage
                  imageKey="image_unavailable"
                  customUrl="https://mfphburxtwqskgtgpjop.supabase.co/storage/v1/object/public/product-images/products/khamrah-qahwa/bf592492-6c41-44b0-bcdf-8d228f4b50e3.png"
                  alt="Perfume Network Khamrah four-piece 1ml sampling set"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <p className="font-body text-[11px] leading-[16px] text-muted-text mt-2">
                Retailer 4 × 1ml Khamrah sampler shown for illustration only; this is not PerfumePaglu&apos;s 5ml, 10ml, or 30ml decant packaging.
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-3 md:gap-4 lg:pl-6">
              <p className="font-body text-[11px] md:text-[12px] font-semibold uppercase tracking-widest text-accent-deep">
                The Decant Programme
              </p>
              <h2 className="font-headline text-[30px] leading-[36px] md:text-[48px] md:leading-[54px] font-medium tracking-[-0.25px] md:tracking-[-0.5px] text-on-surface">
                Wear Before You Commit.
              </h2>
              <p className="font-body text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] text-muted-text max-w-prose">
                Hand-filled in 5ml, 10ml, and 30ml glass atomizers directly from authentic retail flacons. Experience complex oud and amber dry-downs on your skin for weeks before investing in a full bottle.
              </p>
              <div className="grid grid-cols-3 gap-2 md:gap-4 pt-2">
                <div className="border border-outline-variant bg-surface-bright p-3 md:p-4 rounded-xs">
                  <p className="font-mono text-[15px] md:text-[16px] font-semibold text-on-surface tabular-nums">
                    5ml
                  </p>
                  <p className="font-body text-[12px] md:text-[13px] text-muted-text">
                    ~75 sprays
                  </p>
                </div>
                <div className="border border-outline-variant bg-surface-bright p-3 md:p-4 rounded-xs">
                  <p className="font-mono text-[15px] md:text-[16px] font-semibold text-on-surface tabular-nums">
                    10ml
                  </p>
                  <p className="font-body text-[12px] md:text-[13px] text-muted-text">
                    ~150 sprays
                  </p>
                </div>
                <div className="border border-outline-variant bg-surface-bright p-3 md:p-4 rounded-xs">
                  <p className="font-mono text-[15px] md:text-[16px] font-semibold text-on-surface tabular-nums">
                    30ml
                  </p>
                  <p className="font-body text-[12px] md:text-[13px] text-muted-text">
                    Travel flacon
                  </p>
                </div>
              </div>
              <div className="pt-2">
                <Link
                  href="/shop?size=5ml"
                  className="inline-flex w-full md:w-auto items-center justify-center px-6 py-3.5 bg-primary text-on-primary rounded-xs uppercase tracking-widest font-body text-[13px] font-bold hover:bg-dark-section transition-colors duration-150 whitespace-nowrap"
                >
                  Build a Discovery Set
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Full Bottle Collection & 6. New Arrivals */}
        <section id="new-arrivals" className="hidden md:block py-16 border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-8 grid grid-cols-12 gap-8">
            <div className="col-span-5 bg-surface-container border border-outline-variant rounded-sm p-8 flex flex-col justify-between">
              <div>
                <p className="font-body text-[12px] font-semibold uppercase tracking-widest text-accent-deep">
                  Full Bottle Archive
                </p>
                <h2 className="font-headline text-[36px] leading-[42px] font-semibold text-on-surface mt-2">
                  Collector Flacons
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-muted-text mt-4">
                  Sealed 75ml and 100ml presentation bottles sourced directly from Arabian fragrance houses.
                </p>
              </div>
              <div className="mt-8">
                <Link
                  href="/shop?size=Full+Bottle"
                  className="inline-flex items-center gap-2 font-body text-[13px] font-bold uppercase tracking-widest text-on-surface border-b border-primary pb-1 hover:text-accent-deep"
                >
                  <span>Browse Full Bottles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="col-span-7 flex flex-col gap-6">
              <div className="flex items-end justify-between">
                <h2 className="font-headline text-[36px] leading-[42px] font-semibold text-on-surface">
                  New Arrivals
                </h2>
                <Link
                  href="/shop?filter=new"
                  className="font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface border-b border-primary pb-1 hover:text-accent-deep"
                >
                  See All New
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {displayNewArrivals.map((item) => {
                  const fullBottle =
                    item.variants.find((v) => v.sizeCategory === 'Full Bottle') ||
                    item.variants[item.variants.length - 1];
                  return (
                    <Link
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="group bg-surface-bright border border-outline-variant rounded-sm p-4 flex items-center gap-4 hover:border-primary transition-colors duration-150"
                    >
                      <div className="w-24 h-28 relative rounded-xs bg-surface-container shrink-0 overflow-hidden">
                        <SafeImage
                          imageKey={item.customImageUrl ? item.imageKey : 'image_unavailable'}
                          customUrl={item.customImageUrl}
                          alt={
                            item.customImageUrl
                              ? item.name
                              : `Verified product photo pending for ${item.brand} ${item.name}`
                          }
                          sizes="96px"
                        />
                      </div>
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
                          {item.brand}
                        </span>
                        <h3 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface group-hover:text-accent-deep truncate">
                          {item.name}
                        </h3>
                        <p className="font-body text-[13px] text-muted-text">
                          {item.accordSummary} · 100ml
                        </p>
                        <span className="font-mono text-[13px] font-medium text-on-surface tabular-nums mt-1">
                          ${(fullBottle?.price ?? 48).toFixed(2)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Fragrance Notes Explorer */}
        <section className="py-12 md:py-16 border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8 text-center">
            <p className="font-body text-[12px] font-semibold uppercase tracking-widest text-accent-deep">
              Olfactory Index
            </p>
            <h2 className="font-headline text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] font-semibold text-on-surface mt-1">
              Explore by Fragrance Note
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6 max-w-3xl mx-auto">
              {OLFACTORY_NOTES.map((note) => (
                <Link
                  key={note}
                  href={`/shop?note=${encodeURIComponent(note)}`}
                  className="px-4 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface hover:border-primary hover:bg-surface-container transition-colors duration-150 whitespace-nowrap"
                >
                  {note}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Editorial Brand Story (Dark Section #24221F) */}
        <section className="bg-dark-section text-on-dark-section py-10 md:py-20">
          <div className="max-w-[1360px] mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-3 md:gap-4">
              <p className="font-body text-[11px] md:text-[12px] font-semibold uppercase tracking-widest text-accent">
                Our Philosophy
              </p>
              <h2 className="font-headline text-[26px] leading-[32px] md:text-[48px] md:leading-[54px] font-medium tracking-[-0.25px] md:tracking-[-0.5px] text-on-dark-section">
                Heritage Craft, Accessible Discovery.
              </h2>
              <p className="font-body text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] text-on-dark-section-muted max-w-prose">
                Arabian perfumery has always celebrated patience—resin aged in clay, rose petals distilled at dawn, and oud layered to linger from dusk until morning. PerfumePaglu bridges centuries-old craftsmanship with modern, unhurried scent discovery.
              </p>
            </div>

            {/* Archival Botanical Provenance Ledger (Slot 7+ Typographic Craft Card) */}
            <div className="hidden lg:block lg:col-span-6">
              <div className="border border-outline/25 rounded-xs bg-dark-section p-8 flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-outline/20 pb-4">
                  <div>
                    <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent">
                      Apothecary Provenance
                    </p>
                    <h3 className="font-headline text-[24px] font-semibold text-on-dark-section mt-0.5">
                      Raw Materials &amp; Extraction
                    </h3>
                  </div>
                  <Sparkles className="w-5 h-5 text-accent" strokeWidth={1.5} />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-accent">
                      <Flame className="w-4 h-4" strokeWidth={1.5} />
                      <span className="font-body text-[11px] font-semibold uppercase tracking-widest">
                        Resinous Heartwood
                      </span>
                    </div>
                    <p className="font-headline text-[20px] text-on-dark-section">
                      Cambodian &amp; Assam Oud
                    </p>
                    <p className="font-body text-[13px] text-on-dark-section-muted">
                      Hydro-distilled aged agarwood chips cured for smoky, leathery depth.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-accent">
                      <Flower2 className="w-4 h-4" strokeWidth={1.5} />
                      <span className="font-body text-[11px] font-semibold uppercase tracking-widest">
                        Dawn Harvest
                      </span>
                    </div>
                    <p className="font-headline text-[20px] text-on-dark-section">
                      Taif Damask Rose
                    </p>
                    <p className="font-body text-[13px] text-on-dark-section-muted">
                      Picked at 2,000m elevation before sunrise and distilled in copper stills.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-4 border-t border-outline/15">
                    <div className="flex items-center gap-2 text-accent">
                      <Droplets className="w-4 h-4" strokeWidth={1.5} />
                      <span className="font-body text-[11px] font-semibold uppercase tracking-widest">
                        Dhofar Tears
                      </span>
                    </div>
                    <p className="font-headline text-[20px] text-on-dark-section">
                      Omani Hojari Frankincense
                    </p>
                    <p className="font-body text-[13px] text-on-dark-section-muted">
                      Translucent green sacra resin yielding mineral citrus and temple smoke.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 pt-4 border-t border-outline/15">
                    <div className="flex items-center gap-2 text-accent">
                      <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                      <span className="font-body text-[11px] font-semibold uppercase tracking-widest">
                        Pure Decanting
                      </span>
                    </div>
                    <p className="font-headline text-[20px] text-on-dark-section">
                      Untouched Retail Flacons
                    </p>
                    <p className="font-body text-[13px] text-on-dark-section-muted">
                      Drawn by sterile syringe into UV-shielded glass atomizers on demand.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 9. Newsletter */}
        <section className="py-12 md:py-16 bg-surface-container border-b border-outline-variant">
          <div className="max-w-xl mx-auto px-4 md:px-6 text-center flex flex-col gap-4">
            <h2 className="font-headline text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] font-semibold text-on-surface">
              The Discovery Dispatch
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-muted-text">
              Receive quiet notes on new Arabian house arrivals, limited decant drops, and seasonal scent guides.
            </p>
            {subscribed ? (
              <div className="mt-2 py-3 px-4 bg-surface-bright border border-outline-variant rounded-xs flex items-center justify-center gap-2 text-success font-body text-[14px]">
                <Check className="w-4 h-4" />
                <span>You are subscribed to The Discovery Dispatch.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-1"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  className="flex-1 px-4 py-3 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface placeholder:text-muted-text focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section transition-colors duration-150 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <SiteFooter variant="full" />
    </div>
  );
}
