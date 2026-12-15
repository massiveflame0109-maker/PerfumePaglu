'use client';

import Link from 'next/link';
import {
  BadgeCheck,
  FlaskConical,
  LayoutDashboard,
  Package,
  ReceiptText,
  Store,
} from 'lucide-react';

export type AdminTabKey =
  | 'overview'
  | 'products'
  | 'orders'
  | 'brands'
  | 'decants';

interface AdminSidebarProps {
  activeTab: AdminTabKey;
  onSelectTab?: (tab: AdminTabKey) => void;
}

export function AdminSidebar({ activeTab, onSelectTab }: AdminSidebarProps) {
  const navItems: Array<{
    key: AdminTabKey;
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'overview', label: 'Overview', href: '/admin', icon: LayoutDashboard },
    {
      key: 'products',
      label: 'Products',
      href: '/admin?tab=products',
      icon: Package,
    },
    { key: 'orders', label: 'Orders', href: '/admin?tab=orders', icon: ReceiptText },
    { key: 'brands', label: 'Brands', href: '/admin?tab=brands', icon: BadgeCheck },
    {
      key: 'decants',
      label: 'Decant Inventory',
      href: '/admin?tab=decants',
      icon: FlaskConical,
    },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 min-h-screen bg-dark-section text-on-dark-section p-6 flex-col justify-between shrink-0">
        <div className="flex flex-col gap-8">
          <div className="border-b border-outline/20 pb-4">
            <Link
              href="/"
              className="font-headline text-[22px] font-semibold tracking-widest uppercase text-on-dark-section block"
            >
              PERFUMEPAGLU
            </Link>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent mt-1">
              Admin Atelier
            </p>
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.key;
              if (onSelectTab) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelectTab(item.key)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xs font-body text-[12px] font-semibold uppercase tracking-wider text-left transition-colors ${
                      isActive
                        ? 'bg-surface/10 text-on-dark-section'
                        : 'text-on-dark-section-muted hover:text-on-dark-section'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              }
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xs font-body text-[12px] font-semibold uppercase tracking-wider transition-colors ${
                    isActive
                      ? 'bg-surface/10 text-on-dark-section'
                      : 'text-on-dark-section-muted hover:text-on-dark-section'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-outline/20 pt-4 flex flex-col gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-body text-[13px] text-accent hover:text-on-dark-section"
          >
            <Store className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
          <p className="font-body text-[13px] text-on-dark-section-muted">
            Demo Portfolio Mode
          </p>
        </div>
      </aside>

      {/* Mobile Top Bar for Admin */}
      <div className="md:hidden bg-dark-section text-on-dark-section px-4 py-3 flex items-center justify-between border-b border-outline/20">
        <div>
          <Link
            href="/"
            className="font-headline text-[18px] font-semibold tracking-widest uppercase text-on-dark-section"
          >
            PERFUMEPAGLU
          </Link>
          <span className="ml-2 font-body text-[10px] uppercase tracking-widest text-accent">
            Admin
          </span>
        </div>
        <Link
          href="/"
          className="font-body text-[12px] text-accent hover:text-on-dark-section"
        >
          Storefront
        </Link>
      </div>
    </>
  );
}
