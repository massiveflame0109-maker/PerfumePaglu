'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from './StoreProvider';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ProductCard } from './ProductCard';

const BRAND_OPTIONS = ['Amouage', 'Lattafa Pride', 'Lattafa', 'Maison Rasasi', 'Swiss Arabian', 'Afnan'];
const FAMILY_OPTIONS = ['Oud & Woody', 'Amber Spicy', 'Floral Oriental', 'Gourmand'];
const SIZE_OPTIONS = ['5ml', '10ml', '30ml', 'Full Bottle'] as const;

export function ShopCatalogueClient() {
  const searchParams = useSearchParams();
  const { products } = useStore();

  const initialBrand = searchParams.get('brand');
  const initialFamily = searchParams.get('family');
  const initialSize = searchParams.get('size');
  const initialNote = searchParams.get('note') || '';
  const initialQuery = searchParams.get('q') || '';
  const initialFilter = searchParams.get('filter') || '';

  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>(
    initialFamily ? [initialFamily] : []
  );
  const [selectedSize, setSelectedSize] = useState<string>(initialSize || '');
  const [maxPrice, setMaxPrice] = useState<number>(350);
  const [inStockOnly, setInStockOnly] = useState<boolean>(true);
  const [onlyNewArrivals, setOnlyNewArrivals] = useState<boolean>(
    initialFilter === 'new'
  );
  const [noteFilter, setNoteFilter] = useState<string>(initialNote);
  const [searchText, setSearchText] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<string>('Featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const toggleFamily = (family: string) => {
    setSelectedFamilies((prev) =>
      prev.includes(family) ? prev.filter((f) => f !== family) : [...prev, family]
    );
  };

  const resetFilters = () => {
    setSelectedBrands([]);
    setSelectedFamilies([]);
    setSelectedSize('');
    setMaxPrice(350);
    setInStockOnly(true);
    setOnlyNewArrivals(false);
    setNoteFilter('');
    setSearchText('');
  };

  const activeFilterCount =
    selectedBrands.length +
    selectedFamilies.length +
    (selectedSize ? 1 : 0) +
    (maxPrice < 350 ? 1 : 0) +
    (onlyNewArrivals ? 1 : 0) +
    (noteFilter ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedBrands.length > 0) {
        const matchesBrand = selectedBrands.some(
          (b) => p.brand.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(p.brand.toLowerCase())
        );
        if (!matchesBrand) return false;
      }

      if (selectedFamilies.length > 0 && !selectedFamilies.includes(p.family)) {
        return false;
      }

      if (selectedSize) {
        const hasSize = p.variants.some((v) => v.sizeCategory === selectedSize);
        if (!hasSize) return false;
      }

      if (onlyNewArrivals && !p.isNewArrival) {
        return false;
      }

      if (noteFilter) {
        const needle = noteFilter.toLowerCase().replace('cambodian ', '').replace('kashmiri ', '').replace('black ', '').replace('labdanum ', '').replace('roasted ', '');
        const haystack = `${p.topNotes} ${p.heartNotes} ${p.baseNotes} ${p.accordSummary} ${p.description}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }

      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = `${p.name} ${p.brand} ${p.accordSummary} ${p.topNotes} ${p.heartNotes} ${p.baseNotes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const relevantVariants = selectedSize
        ? p.variants.filter((v) => v.sizeCategory === selectedSize)
        : p.variants;

      const minPrice = Math.min(...relevantVariants.map((v) => v.price));
      if (minPrice > maxPrice) return false;

      if (inStockOnly) {
        const anyInStock = relevantVariants.some((v) => v.stock > 0);
        if (!anyInStock) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'Price: Low to High') {
      sorted.sort(
        (a, b) =>
          Math.min(...a.variants.map((v) => v.price)) -
          Math.min(...b.variants.map((v) => v.price))
      );
    } else if (sortBy === 'Price: High to Low') {
      sorted.sort(
        (a, b) =>
          Math.min(...b.variants.map((v) => v.price)) -
          Math.min(...a.variants.map((v) => v.price))
      );
    } else if (sortBy === 'New Arrivals') {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else if (sortBy === 'Popularity') {
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
    }

    return sorted;
  }, [
    products,
    selectedBrands,
    selectedFamilies,
    selectedSize,
    onlyNewArrivals,
    noteFilter,
    searchText,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-6 md:py-12">
        {/* Page Title & Sorting Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-outline-variant pb-4 md:pb-6 mb-6 md:mb-8 gap-4">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Curated Catalogue
            </p>
            <h1 className="font-headline text-[26px] leading-[32px] md:text-[48px] md:leading-[54px] font-medium tracking-[-0.5px] text-on-surface mt-1">
              All Fragrances
            </h1>
            {(noteFilter || searchText) && (
              <div className="flex items-center gap-2 mt-2 font-body text-[13px] text-muted-text">
                {noteFilter && <span>Note: {noteFilter}</span>}
                {searchText && <span>Search: &ldquo;{searchText}&rdquo;</span>}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-accent-deep underline hover:text-on-surface"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-6">
            <span className="font-body text-[13px] text-muted-text tabular-nums">
              Showing {filteredProducts.length} of {products.length} fragrances
            </span>
            <label className="flex items-center gap-2">
              <span className="font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text">
                Sort by
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort fragrances"
                className="bg-surface-bright border border-outline-variant rounded-xs px-3 py-2 font-body text-[13px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option>Featured</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>New Arrivals</option>
                <option>Popularity</option>
              </select>
            </label>
          </div>
        </div>

        {/* Mobile Filter & Sort Controls */}
        <div className="flex md:hidden items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="flex-1 py-2.5 px-3 bg-surface-container border border-outline-variant rounded-xs flex items-center justify-center gap-2 font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort fragrances"
            className="flex-1 py-2.5 px-3 bg-surface-bright border border-outline-variant rounded-xs font-body text-[13px] text-on-surface"
          >
            <option value="Featured">Sort: Featured</option>
            <option value="Price: Low to High">Price: Low to High</option>
            <option value="Price: High to Low">Price: High to Low</option>
            <option value="New Arrivals">New Arrivals</option>
            <option value="Popularity">Popularity</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Filter Sidebar */}
          <aside
            aria-label="Product Filters"
            className="hidden lg:flex lg:col-span-3 bg-surface-container border border-outline-variant rounded-sm p-6 flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-2">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text hover:text-on-surface"
              >
                Reset
              </button>
            </div>

            {/* Brand */}
            <div className="flex flex-col gap-1.5">
              <h3 className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface mb-1">
                Brand
              </h3>
              {BRAND_OPTIONS.map((brand) => {
                const count = products.filter((p) => p.brand === brand).length;
                if (count === 0) return null;
                return (
                  <label
                    key={brand}
                    className="flex items-center gap-2 font-body text-[13px] text-on-surface cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded-xs border-outline text-primary focus:ring-primary"
                    />
                    <span>
                      {brand} ({count})
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Fragrance Family */}
            <div className="flex flex-col gap-1.5 border-t border-outline-variant pt-4">
              <h3 className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface mb-1">
                Fragrance Family
              </h3>
              {FAMILY_OPTIONS.map((family) => (
                <label
                  key={family}
                  className="flex items-center gap-2 font-body text-[13px] text-on-surface cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedFamilies.includes(family)}
                    onChange={() => toggleFamily(family)}
                    className="rounded-xs border-outline text-primary focus:ring-primary"
                  />
                  <span>{family}</span>
                </label>
              ))}
            </div>

            {/* Size */}
            <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
              <h3 className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface">
                Size
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {SIZE_OPTIONS.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(active ? '' : size)}
                      className={`px-2.5 py-1 rounded-xs font-mono text-[13px] transition-colors ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-bright border border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Range */}
            <div className="flex flex-col gap-2 border-t border-outline-variant pt-4">
              <h3 className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface">
                Price Range
              </h3>
              <input
                type="range"
                min={10}
                max={350}
                step={5}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum price"
                className="w-full accent-primary"
              />
              <div className="flex justify-between font-mono text-[13px] text-muted-text tabular-nums">
                <span>$10</span>
                <span>Up to ${maxPrice}</span>
              </div>
            </div>

            {/* Availability */}
            <div className="flex flex-col gap-1.5 border-t border-outline-variant pt-4">
              <h3 className="font-body text-[12px] font-semibold uppercase tracking-wider text-on-surface mb-1">
                Availability
              </h3>
              <label className="flex items-center gap-2 font-body text-[13px] text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded-xs border-outline text-primary focus:ring-primary"
                />
                <span>In Stock Only</span>
              </label>
              <label className="flex items-center gap-2 font-body text-[13px] text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyNewArrivals}
                  onChange={(e) => setOnlyNewArrivals(e.target.checked)}
                  className="rounded-xs border-outline text-primary focus:ring-primary"
                />
                <span>New Arrivals Only</span>
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <section className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-surface-bright border border-outline-variant rounded-sm p-12 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-[24px] font-semibold text-on-surface">
                  No matching fragrances found
                </p>
                <p className="font-body text-[14px] text-muted-text max-w-md">
                  Try widening your price range or clearing active brand and family filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-2 px-6 py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-bold uppercase tracking-widest"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} compactMobile />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-dark-section/40 flex items-end lg:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-surface border-t border-outline-variant rounded-t-md p-6 flex flex-col gap-5 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
                <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                  Filter Fragrances
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-surface-container"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <p className="font-body text-[12px] font-semibold uppercase text-on-surface">
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {SIZE_OPTIONS.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(active ? '' : size)}
                        className={`px-3 py-1.5 rounded-xs font-mono text-[13px] ${
                          active
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-bright border border-outline-variant text-on-surface'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <p className="font-body text-[12px] font-semibold uppercase text-on-surface">
                  Fragrance Family
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {FAMILY_OPTIONS.map((family) => (
                    <label
                      key={family}
                      className="flex items-center gap-2 font-body text-[13px] text-on-surface"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFamilies.includes(family)}
                        onChange={() => toggleFamily(family)}
                        className="rounded-xs border-outline text-primary"
                      />
                      <span>{family}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetFilters();
                    setMobileFiltersOpen(false);
                  }}
                  className="px-4 py-3 border border-outline-variant rounded-xs font-body text-[12px] font-bold uppercase tracking-widest text-on-surface"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest"
                >
                  Apply Filters ({filteredProducts.length})
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteFooter variant="compact" />
    </div>
  );
}
