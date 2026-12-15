'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Minus, Plus } from 'lucide-react';
import { useStore } from '@/components/StoreProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SafeImage } from '@/components/SafeImage';
import type { OrderRecord } from '@/lib/types';

export default function CartPage() {
  const {
    products,
    cart,
    user,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    showToast,
  } = useStore();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customerName, setCustomerName] = useState(user.name);
  const [customerEmail, setCustomerEmail] = useState(user.email);
  const [shippingAddress, setShippingAddress] = useState(
    `${user.shippingAddressLine1}, ${user.shippingAddressLine2}`
  );
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const detailedItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      const variant = product?.variants.find((v) => v.id === entry.variantId);
      if (!product || !variant) return null;
      return {
        ...entry,
        product,
        variant,
        lineTotal: variant.price * entry.quantity,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const totalCount = detailedItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !shippingAddress.trim()) {
      showToast('Please enter your shipping details');
      return;
    }
    const order = placeOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      shippingAddress: shippingAddress.trim(),
    });
    if (order) {
      setConfirmedOrder(order);
      setCheckoutOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="border-b border-outline-variant pb-6 mb-8 flex items-center justify-between">
          <h1 className="font-headline text-[32px] md:text-[48px] leading-[38px] md:leading-[54px] font-medium tracking-[-0.5px] text-on-surface">
            Shopping Bag
          </h1>
          <span className="font-body text-[14px] text-muted-text tabular-nums">
            {totalCount} {totalCount === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {confirmedOrder ? (
          <section className="max-w-2xl mx-auto bg-surface-bright border border-outline-variant rounded-sm p-8 flex flex-col gap-5">
            <div className="flex items-center gap-3 text-success">
              <CheckCircle2 className="w-6 h-6" />
              <span className="font-body text-[12px] font-semibold uppercase tracking-widest">
                Order Confirmed — Preparing Dispatch
              </span>
            </div>
            <div>
              <h2 className="font-headline text-[32px] font-semibold text-on-surface">
                Thank you, {confirmedOrder.customerName}
              </h2>
              <p className="font-body text-[14px] text-muted-text mt-1">
                Order <span className="font-mono text-on-surface">{confirmedOrder.id}</span> has been recorded in your account history.
              </p>
            </div>
            <div className="bg-surface-container border border-outline-variant rounded-xs p-4 flex flex-col gap-2">
              <p className="font-body text-[13px] text-on-surface">
                <strong className="font-semibold">Items:</strong> {confirmedOrder.itemsSummary}
              </p>
              <p className="font-body text-[13px] text-on-surface">
                <strong className="font-semibold">Ship to:</strong> {confirmedOrder.shippingAddress}
              </p>
              <p className="font-mono text-[14px] text-on-surface tabular-nums pt-1">
                Total: ${confirmedOrder.total.toFixed(2)}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/account"
                className="px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section"
              >
                View Order History
              </Link>
              <Link
                href="/shop"
                className="px-6 py-3 border border-primary text-on-surface rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-surface-container"
              >
                Continue Exploring
              </Link>
            </div>
          </section>
        ) : detailedItems.length === 0 ? (
          <section className="bg-surface-bright border border-outline-variant rounded-sm p-12 text-center flex flex-col items-center gap-4">
            <h2 className="font-headline text-[28px] font-semibold text-on-surface">
              Your shopping bag is empty
            </h2>
            <p className="font-body text-[14px] text-muted-text max-w-md">
              Explore our curated Middle Eastern flacons and 5ml–30ml glass discovery decants.
            </p>
            <Link
              href="/shop"
              className="mt-2 px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section"
            >
              Browse Catalogue
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items */}
            <section className="lg:col-span-8 flex flex-col divide-y divide-outline-variant border-t border-b border-outline-variant">
              {detailedItems.map((item) => (
                <article
                  key={`${item.productId}-${item.variantId}`}
                  className="py-6 flex items-center gap-4 md:gap-6"
                >
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="w-20 h-28 md:w-24 md:h-32 relative rounded-xs border border-outline-variant bg-surface-container shrink-0 overflow-hidden"
                  >
                    <SafeImage
                      imageKey={item.product.imageKey}
                      customUrl={item.product.customImageUrl}
                      alt={item.product.name}
                      sizes="96px"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col gap-1 min-w-0">
                    <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-muted-text">
                      {item.product.brand}
                    </p>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="font-headline text-[20px] md:text-[22px] leading-[26px] font-semibold text-on-surface hover:text-accent-deep truncate"
                    >
                      {item.product.name}
                    </Link>
                    <p className="font-body text-[13px] text-muted-text">
                      Size: {item.variant.label}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      className="self-start mt-2 font-body text-[11px] font-semibold uppercase tracking-wider text-muted-text hover:text-error"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex items-center border border-outline-variant bg-surface-bright rounded-xs h-10 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, -1)
                      }
                      aria-label="Decrease quantity"
                      className="w-9 h-full flex items-center justify-center hover:bg-surface-container"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-mono text-[13px] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, 1)
                      }
                      aria-label="Increase quantity"
                      className="w-9 h-full flex items-center justify-center hover:bg-surface-container"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="w-20 md:w-24 text-right font-mono text-[16px] font-semibold text-on-surface tabular-nums shrink-0">
                    ${item.lineTotal.toFixed(2)}
                  </p>
                </article>
              ))}
            </section>

            {/* Order Summary */}
            <aside className="lg:col-span-4 bg-surface-container border border-outline-variant rounded-sm p-6 md:p-8 flex flex-col gap-4">
              <h2 className="font-headline text-[22px] font-semibold text-on-surface border-b border-outline-variant pb-2">
                Order Summary
              </h2>
              <div className="flex justify-between font-body text-[14px] text-on-surface">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-body text-[14px] text-muted-text">
                <span>Insured Shipping</span>
                <span className="font-mono">Complimentary</span>
              </div>
              <div className="flex justify-between font-body text-[16px] font-semibold text-on-surface border-t border-outline-variant pt-4">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
              </div>

              {!checkoutOpen ? (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="w-full py-3.5 mt-2 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section transition-colors duration-150"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <form
                  onSubmit={handleCheckoutSubmit}
                  className="mt-2 pt-4 border-t border-outline-variant flex flex-col gap-3"
                >
                  <p className="font-body text-[12px] font-semibold uppercase tracking-wider text-accent-deep">
                    Dispatch Details
                  </p>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Email Address"
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                  <textarea
                    rows={2}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Shipping Address"
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section"
                  >
                    Confirm Demonstration Order
                  </button>
                </form>
              )}

              <p className="font-body text-[13px] text-muted-text text-center">
                Portfolio demonstration — no live payment processed.
              </p>
            </aside>
          </div>
        )}
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
