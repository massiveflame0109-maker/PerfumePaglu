'use client';

import Link from 'next/link';
import { isAdminEmail } from '@/lib/admin-access';
import { useStore } from './StoreProvider';

interface SiteFooterProps {
  variant?: 'full' | 'compact';
}

export function SiteFooter({ variant = 'compact' }: SiteFooterProps) {
  const { user } = useStore();
  const canAccessAdmin = user.isSignedIn && isAdminEmail(user.email);

  if (variant === 'full') {
    return (
      <footer className="bg-dark-section text-on-dark-section py-12 md:py-16">
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 flex flex-col gap-2">
            <p className="font-headline text-[28px] leading-[34px] font-semibold tracking-widest uppercase text-on-dark-section">
              PERFUMEPAGLU
            </p>
            <p className="font-body text-[14px] leading-[22px] text-on-dark-section-muted max-w-xs">
              Find Your Next Obsession. A curated portfolio destination for Middle Eastern and Arabian fragrance discovery.
            </p>
          </div>

          <div className="hidden md:flex md:col-span-2 flex-col gap-2">
            <p className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-widest text-accent">
              Shop
            </p>
            <Link href="/shop?filter=new" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              New Arrivals
            </Link>
            <Link href="/shop" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Bestsellers
            </Link>
            <Link href="/shop?size=Full+Bottle" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Full Bottles
            </Link>
            <Link href="/shop?size=5ml" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Discovery Decants
            </Link>
          </div>

          <div className="hidden md:flex md:col-span-3 flex-col gap-2">
            <p className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-widest text-accent">
              Houses
            </p>
            <Link href="/shop?brand=Amouage" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Amouage
            </Link>
            <Link href="/shop?brand=Lattafa" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Lattafa Perfumes
            </Link>
            <Link href="/shop?brand=Rasasi" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Rasasi
            </Link>
            <Link href="/shop?brand=Swiss+Arabian" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Swiss Arabian
            </Link>
          </div>

          <div className="hidden md:flex md:col-span-3 flex-col gap-2">
            <p className="font-body text-[12px] leading-[16px] font-semibold uppercase tracking-widest text-accent">
              Client Care
            </p>
            <Link href="/#decants" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Decant Authenticity
            </Link>
            <Link href="/cart" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Shipping &amp; Packaging
            </Link>
            <Link href="/account" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Account &amp; Orders
            </Link>
            {canAccessAdmin && (
              <Link href="/admin" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
                Admin Portal
              </Link>
            )}
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-4 md:px-8 mt-8 md:mt-12 pt-6 border-t border-outline/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p className="font-body text-[13px] text-on-dark-section-muted">
            © 2026 PERFUMEPAGLU. Portfolio Demonstration.
          </p>
          <div className="flex items-center gap-4">
            {canAccessAdmin && (
              <Link href="/admin" className="md:hidden font-body text-[13px] text-accent hover:text-on-dark-section">
                Admin Portal
              </Link>
            )}
            <p className="font-body text-[13px] text-on-dark-section-muted">
              Crafted with quiet precision.
            </p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-dark-section text-on-dark-section py-8 md:py-12 mt-12">
      <div className="max-w-[1360px] mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <Link href="/" className="font-headline text-[22px] font-semibold tracking-widest uppercase">
          PERFUMEPAGLU
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/shop" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
            Shop Catalogue
          </Link>
          {canAccessAdmin && (
            <Link href="/admin" className="font-body text-[13px] text-on-dark-section-muted hover:text-on-dark-section">
              Admin Portal
            </Link>
          )}
          <p className="font-body text-[13px] text-on-dark-section-muted">
            © 2026 PERFUMEPAGLU.
          </p>
        </div>
      </div>
    </footer>
  );
}
