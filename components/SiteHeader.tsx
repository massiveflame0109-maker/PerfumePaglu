'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from './StoreProvider';
import { SafeImage } from './SafeImage';
import { isAdminEmail } from '@/lib/admin-access';

interface SiteHeaderProps {
  mobileBackHref?: string;
}

export function SiteHeader({ mobileBackHref }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCartCount, wishlist, user, products } = useStore();
  const canAccessAdmin = user.isSignedIn && isAdminEmail(user.email);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.accordSummary.toLowerCase().includes(q) ||
          p.topNotes.toLowerCase().includes(q) ||
          p.heartNotes.toLowerCase().includes(q) ||
          p.baseNotes.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, searchQuery]);

  const navLinks = [
    { label: 'New Arrivals', href: '/shop?filter=new' },
    { label: 'Shop All', href: '/shop' },
    { label: 'Brands', href: '/#brands' },
    { label: 'Decants', href: '/shop?size=5ml' },
    { label: 'Collections', href: '/#collections' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        {/* Desktop Header */}
        <div className="hidden md:flex max-w-[1360px] mx-auto px-8 h-20 items-center justify-between gap-6">
          <Link
            href="/"
            className="font-headline text-[28px] leading-[34px] font-semibold tracking-widest uppercase text-on-surface whitespace-nowrap shrink-0"
          >
            PERFUMEPAGLU
          </Link>

          <nav aria-label="Primary Navigation" className="flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive =
                link.href === '/shop' && pathname === '/shop';
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`font-body text-[12px] leading-[16px] font-semibold uppercase tracking-widest whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-accent-deep border-b border-accent-deep pb-0.5'
                      : 'text-on-surface hover:text-accent-deep'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search fragrances"
              className="w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container transition-colors duration-150"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>
            <Link
              href={user.isSignedIn ? '/account' : '/login'}
              aria-label="Customer account"
              className={`w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface transition-colors duration-150 ${
                pathname === '/account' || pathname === '/login'
                  ? 'bg-surface-container'
                  : 'hover:bg-surface-container'
              }`}
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </Link>
            <Link
              href="/wishlist"
              aria-label={`Wishlist, ${wishlist.length} items`}
              className={`relative w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface transition-colors duration-150 ${
                pathname === '/wishlist'
                  ? 'bg-surface-container'
                  : 'hover:bg-surface-container'
              }`}
            >
              <Heart
                className="w-[18px] h-[18px]"
                strokeWidth={1.75}
                fill={pathname === '/wishlist' ? 'currentColor' : 'none'}
              />
            </Link>
            <Link
              href="/cart"
              aria-label={`Shopping cart, ${totalCartCount} items`}
              className={`relative w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface transition-colors duration-150 ${
                pathname === '/cart'
                  ? 'bg-surface-container'
                  : 'hover:bg-surface-container'
              }`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary text-on-primary font-mono text-[10px] flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Header (h-16 = 64px <= 15% mobile viewport cap) */}
        <div className="flex md:hidden px-4 h-16 items-center justify-between">
          {mobileBackHref ? (
            <Link
              href={mobileBackHref}
              aria-label="Back to catalogue"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.75} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          )}

          <Link
            href="/"
            className="font-headline text-[22px] leading-[28px] font-semibold tracking-widest uppercase text-on-surface whitespace-nowrap"
          >
            PERFUMEPAGLU
          </Link>

          <div className="flex items-center gap-1">
            {!mobileBackHref && (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search fragrances"
                className="w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
              >
                <Search className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}
            <Link
              href="/cart"
              aria-label={`Shopping cart, ${totalCartCount} items`}
              className="relative w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
              <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary text-on-primary font-mono text-[10px] flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-dark-section/40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Mobile Navigation"
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-full min-h-screen bg-surface border-r border-outline-variant p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
                  <span className="font-headline text-[22px] font-semibold tracking-widest uppercase text-on-surface">
                    PERFUMEPAGLU
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex flex-col gap-4 pt-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-headline text-[22px] font-semibold text-on-surface py-1 hover:text-accent-deep"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="pt-6 border-t border-outline-variant flex flex-col gap-2">
                <Link
                  href={user.isSignedIn ? '/account' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-body text-[14px] text-on-surface py-2"
                >
                  <User className="w-4 h-4" />
                  <span>{user.isSignedIn ? 'Account' : 'Sign In'}</span>
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-body text-[14px] text-on-surface py-2"
                >
                  <Heart className="w-4 h-4" />
                  <span>Wishlist ({wishlist.length})</span>
                </Link>
                {canAccessAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 font-body text-[13px] text-muted-text py-2"
                  >
                    <span>Admin Atelier</span>
                  </Link>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-dark-section/45 flex items-start justify-center pt-16 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-surface border border-outline-variant rounded-sm p-6 shadow-xl"
            >
              <div className="flex items-center gap-3 border-b border-outline-variant pb-3">
                <Search className="w-5 h-5 text-muted-text shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && searchQuery.trim()) {
                      setSearchOpen(false);
                      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
                    }
                  }}
                  placeholder="Search fragrances, houses, or notes (e.g. Oud, Saffron, Amouage)..."
                  className="flex-1 bg-transparent font-body text-[16px] text-on-surface placeholder:text-muted-text focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-surface-container"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col divide-y divide-outline-variant max-h-80 overflow-y-auto">
                {searchResults.length === 0 ? (
                  <p className="py-6 text-center font-body text-[14px] text-muted-text">
                    No fragrances match &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  searchResults.map((item) => {
                    const lowest = Math.min(...item.variants.map((v) => v.price));
                    return (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="py-3 flex items-center gap-4 hover:bg-surface-container-low px-2 rounded-xs transition-colors"
                      >
                        <div className="w-12 h-14 relative bg-surface-container border border-outline-variant rounded-xs overflow-hidden shrink-0">
                          <SafeImage
                            imageKey={item.customImageUrl ? item.imageKey : 'image_unavailable'}
                            customUrl={item.customImageUrl}
                            alt={
                              item.customImageUrl
                                ? item.name
                                : `Verified product photo pending for ${item.brand} ${item.name}`
                            }
                            sizes="48px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-body text-[11px] uppercase tracking-widest text-muted-text">
                            {item.brand}
                          </p>
                          <p className="font-headline text-[18px] font-semibold text-on-surface truncate">
                            {item.name}
                          </p>
                        </div>
                        <span className="font-mono text-[13px] text-on-surface tabular-nums">
                          From ${lowest.toFixed(2)}
                        </span>
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
