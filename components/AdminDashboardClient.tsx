'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AdminSidebar, type AdminTabKey } from './AdminSidebar';
import { useStore } from './StoreProvider';
import type { OrderRecord } from '@/lib/types';

export function AdminDashboardClient() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as AdminTabKey) || 'overview';
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab);

  const { products, orders, updateOrderStatus } = useStore();

  const metrics = useMemo(() => {
    const orderVolume = orders.reduce((sum, o) => sum + o.total, 0);
    const totalSales = 14820 + Math.max(0, orderVolume - 450);
    const lowStockCount = products.reduce(
      (count, p) =>
        count + p.variants.filter((v) => v.stock <= 5).length,
      0
    );
    const brandSet = new Set(products.map((p) => p.brand));
    return {
      totalSales,
      totalFragrances: products.length,
      brandCount: brandSet.size,
      totalOrders: 307 + orders.length,
      lowStockCount,
    };
  }, [products, orders]);

  const cycleStatus = (order: OrderRecord) => {
    const next: Record<OrderRecord['status'], OrderRecord['status']> = {
      Processing: 'Shipped',
      Shipped: 'Delivered',
      Delivered: 'Processing',
    };
    updateOrderStatus(order.id, next[order.status]);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-on-surface">
      <AdminSidebar activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 p-4 md:p-8 flex flex-col gap-6 md:gap-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-outline-variant pb-4 md:pb-6 gap-4">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Operations Overview
            </p>
            <h1 className="font-headline text-[30px] md:text-[36px] leading-[36px] md:leading-[42px] font-semibold text-on-surface mt-0.5">
              Storefront &amp; Inventory
            </h1>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest hover:bg-dark-section whitespace-nowrap"
          >
            + Add Fragrance
          </Link>
        </header>

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden gap-2 overflow-x-auto pb-1">
          {(['overview', 'products', 'orders', 'brands', 'decants'] as AdminTabKey[]).map(
            (t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1.5 rounded-xs font-body text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap ${
                  activeTab === t
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-bright border border-outline-variant text-on-surface'
                }`}
              >
                {t}
              </button>
            )
          )}
        </div>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <article className="bg-surface-bright border border-outline-variant rounded-sm p-5 md:p-6">
            <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Demo Sales (30d)
            </p>
            <p className="font-mono text-[24px] md:text-[28px] font-semibold text-on-surface mt-2 tabular-nums">
              ${metrics.totalSales.toLocaleString()}
            </p>
            <p className="font-body text-[13px] text-success mt-1">
              +12.4% vs prior period
            </p>
          </article>
          <article className="bg-surface-bright border border-outline-variant rounded-sm p-5 md:p-6">
            <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Total Fragrances
            </p>
            <p className="font-mono text-[24px] md:text-[28px] font-semibold text-on-surface mt-2 tabular-nums">
              {metrics.totalFragrances}
            </p>
            <p className="font-body text-[13px] text-muted-text mt-1">
              Across {metrics.brandCount} Arabian houses
            </p>
          </article>
          <article className="bg-surface-bright border border-outline-variant rounded-sm p-5 md:p-6">
            <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Total Orders
            </p>
            <p className="font-mono text-[24px] md:text-[28px] font-semibold text-on-surface mt-2 tabular-nums">
              {metrics.totalOrders}
            </p>
            <p className="font-body text-[13px] text-muted-text mt-1">
              68% decant discovery orders
            </p>
          </article>
          <article className="bg-surface-bright border border-outline-variant rounded-sm p-5 md:p-6">
            <p className="font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Low Stock Alerts
            </p>
            <p className="font-mono text-[24px] md:text-[28px] font-semibold text-warning mt-2 tabular-nums">
              {metrics.lowStockCount}
            </p>
            <p className="font-body text-[13px] text-muted-text mt-1">
              Variants with ≤ 5 units
            </p>
          </article>
        </section>

        {activeTab === 'overview' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] font-semibold text-on-surface">
                Product Management
              </h2>
              <div className="bg-surface-bright border border-outline-variant rounded-sm overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container border-b border-outline-variant">
                    <tr>
                      <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                        Fragrance
                      </th>
                      <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                        Brand
                      </th>
                      <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                        Stock
                      </th>
                      <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {products.map((prod) => {
                      const totalStock = prod.variants.reduce(
                        (s, v) => s + v.stock,
                        0
                      );
                      const hasLow = prod.variants.some((v) => v.stock <= 4);
                      return (
                        <tr key={prod.id}>
                          <td className="px-4 py-3.5 font-body text-[14px] text-on-surface">
                            {prod.name}
                          </td>
                          <td className="px-4 py-3.5 font-body text-[13px] text-muted-text">
                            {prod.brand}
                          </td>
                          <td
                            className={`px-4 py-3.5 font-mono text-[13px] tabular-nums ${
                              hasLow ? 'text-warning' : 'text-success'
                            }`}
                          >
                            {totalStock} units
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <Link
                              href={`/admin/products/${prod.id}`}
                              className="font-body text-[11px] font-semibold uppercase text-accent-deep hover:underline"
                            >
                              Edit
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] font-semibold text-on-surface">
                Recent Orders
              </h2>
              <div className="bg-surface-bright border border-outline-variant rounded-sm divide-y divide-outline-variant">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order.id}
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                        {order.id}
                      </p>
                      <p className="font-body text-[13px] text-muted-text">
                        {order.customerName} · {order.items.length}{' '}
                        {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                        ${order.total.toFixed(2)}
                      </p>
                      <button
                        type="button"
                        onClick={() => cycleStatus(order)}
                        title="Click to advance order status"
                        className={`font-body text-[11px] font-semibold uppercase hover:underline ${
                          order.status === 'Processing'
                            ? 'text-accent-deep'
                            : 'text-success'
                        }`}
                      >
                        {order.status}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'products' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[28px] font-semibold text-on-surface">
              All Catalogue Products ({products.length})
            </h2>
            <div className="bg-surface-bright border border-outline-variant rounded-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                      Fragrance
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                      House &amp; Origin
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                      Family
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                      Variants
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="px-4 py-3.5 font-body text-[14px] font-semibold text-on-surface">
                        {prod.name}
                      </td>
                      <td className="px-4 py-3.5 font-body text-[13px] text-muted-text">
                        {prod.brand} · {prod.origin}
                      </td>
                      <td className="px-4 py-3.5 font-body text-[13px] text-on-surface">
                        {prod.family}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[13px] text-muted-text tabular-nums">
                        {prod.variants.length} sizes
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/products/${prod.id}`}
                          className="font-body text-[11px] font-semibold uppercase text-accent-deep hover:underline"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'orders' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[28px] font-semibold text-on-surface">
              Order Dispatch Ledger
            </h2>
            <div className="bg-surface-bright border border-outline-variant rounded-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Order ID
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Collector
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Items
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Status
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text text-right">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-3.5 font-mono text-[13px] text-on-surface tabular-nums">
                        {order.id}
                      </td>
                      <td className="px-4 py-3.5 font-body text-[13px] text-on-surface">
                        {order.customerName}
                      </td>
                      <td className="px-4 py-3.5 font-body text-[13px] text-muted-text">
                        {order.itemsSummary}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => cycleStatus(order)}
                          className={`font-body text-[11px] font-semibold uppercase hover:underline ${
                            order.status === 'Processing'
                              ? 'text-accent-deep'
                              : 'text-success'
                          }`}
                        >
                          {order.status}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[13px] text-right tabular-nums">
                        ${order.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'brands' && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from(new Set(products.map((p) => p.brand))).map((brandName) => {
              const items = products.filter((p) => p.brand === brandName);
              return (
                <article
                  key={brandName}
                  className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-2"
                >
                  <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
                    {items[0]?.origin}
                  </p>
                  <h2 className="font-headline text-[24px] font-semibold text-on-surface">
                    {brandName}
                  </h2>
                  <p className="font-body text-[13px] text-muted-text">
                    {items.length} {items.length === 1 ? 'fragrance' : 'fragrances'} active in catalogue
                  </p>
                </article>
              );
            })}
          </section>
        )}

        {activeTab === 'decants' && (
          <section className="flex flex-col gap-4">
            <h2 className="font-headline text-[28px] font-semibold text-on-surface">
              Decant Atomizer Inventory (5ml / 10ml / 30ml)
            </h2>
            <div className="bg-surface-bright border border-outline-variant rounded-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      SKU
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Fragrance
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Format
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text">
                      Price
                    </th>
                    <th className="px-4 py-3 font-body text-[11px] font-semibold uppercase text-muted-text text-right">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {products.flatMap((prod) =>
                    prod.variants
                      .filter((v) => v.sizeCategory !== 'Full Bottle')
                      .map((v) => (
                        <tr key={v.id}>
                          <td className="px-4 py-3 font-mono text-[13px] text-muted-text">
                            {v.sku}
                          </td>
                          <td className="px-4 py-3 font-body text-[14px] text-on-surface">
                            {prod.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-[13px] text-on-surface">
                            {v.label}
                          </td>
                          <td className="px-4 py-3 font-mono text-[13px] tabular-nums">
                            ${v.price.toFixed(2)}
                          </td>
                          <td
                            className={`px-4 py-3 font-mono text-[13px] text-right tabular-nums ${
                              v.stock <= 5 ? 'text-warning' : 'text-success'
                            }`}
                          >
                            {v.stock} units
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
