'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function AccountPage() {
  const router = useRouter();
  const { user, orders, signOut, updateProfile } = useStore();
  const [editingAddress, setEditingAddress] = useState(false);
  const [addr1, setAddr1] = useState(user.shippingAddressLine1);
  const [addr2, setAddr2] = useState(user.shippingAddressLine2);
  const [notes, setNotes] = useState(user.preferredNotes);

  if (!user.isSignedIn) {
    return (
      <div className="min-h-screen flex flex-col bg-surface text-on-surface">
        <SiteHeader />
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-16 flex flex-col items-center justify-center text-center gap-4">
          <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
            Member Profile
          </p>
          <h1 className="font-headline text-[36px] font-semibold text-on-surface">
            Sign in to view your collection &amp; orders
          </h1>
          <Link
            href="/login"
            className="mt-2 px-6 py-3 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section"
          >
            Go to Sign In
          </Link>
        </main>
        <SiteFooter variant="compact" />
      </div>
    );
  }

  const customerOrders = orders.filter(
    (o) =>
      o.customerEmail.toLowerCase() === user.email.toLowerCase() ||
      o.customerName.toLowerCase() === user.name.toLowerCase()
  );

  const displayOrders = customerOrders.length > 0 ? customerOrders : orders.slice(0, 2);

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      preferredNotes: notes,
      shippingAddressLine1: addr1,
      shippingAddressLine2: addr2,
    });
    setEditingAddress(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="border-b border-outline-variant pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Member Profile
            </p>
            <h1 className="font-headline text-[34px] md:text-[48px] leading-[40px] md:leading-[54px] font-medium tracking-[-0.5px] text-on-surface mt-1">
              {user.name}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingAddress((prev) => !prev)}
              className="px-4 py-2.5 border border-outline-variant bg-surface-bright rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface hover:border-primary"
            >
              {editingAddress ? 'Cancel Edit' : 'Edit Profile'}
            </button>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.push('/login');
              }}
              className="px-6 py-2.5 border border-primary rounded-xs font-body text-[12px] font-semibold uppercase tracking-widest text-on-surface hover:bg-surface-container"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile & Shipping */}
          <section className="lg:col-span-4 flex flex-col gap-6">
            {editingAddress ? (
              <form
                onSubmit={handleSaveDetails}
                className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-4"
              >
                <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                  Update Preferences &amp; Address
                </h2>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Preferred Notes
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Street Address
                  </span>
                  <input
                    type="text"
                    value={addr1}
                    onChange={(e) => setAddr1(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    City &amp; Postal Code
                  </span>
                  <input
                    type="text"
                    value={addr2}
                    onChange={(e) => setAddr2(e.target.value)}
                    className="px-3 py-2 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px]"
                  />
                </label>
                <button
                  type="submit"
                  className="py-2.5 bg-primary text-on-primary rounded-xs font-body text-[12px] font-bold uppercase tracking-widest"
                >
                  Save Profile
                </button>
              </form>
            ) : (
              <>
                <div className="bg-surface-container border border-outline-variant rounded-sm p-6 flex flex-col gap-2">
                  <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                    Account Details
                  </h2>
                  <p className="font-body text-[14px] text-on-surface">
                    {user.email}
                  </p>
                  <p className="font-body text-[13px] text-muted-text">
                    Preferred Notes: {user.preferredNotes}
                  </p>
                </div>
                <div className="bg-surface-bright border border-outline-variant rounded-sm p-6 flex flex-col gap-2">
                  <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                    Default Shipping Address
                  </h2>
                  <p className="font-body text-[14px] text-muted-text">
                    {user.shippingAddressLine1}
                    <br />
                    {user.shippingAddressLine2}
                  </p>
                </div>
              </>
            )}
          </section>

          {/* Order History */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            <h2 className="font-headline text-[28px] leading-[34px] font-semibold text-on-surface">
              Order History
            </h2>
            <div className="bg-surface-bright border border-outline-variant rounded-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="bg-surface-container border-b border-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text"
                    >
                      Order ID
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text"
                    >
                      Items
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 font-body text-[12px] font-semibold uppercase tracking-wider text-muted-text text-right"
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {displayOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-4 font-mono text-[13px] font-medium text-on-surface tabular-nums">
                        {order.id}
                      </td>
                      <td className="px-4 py-4 font-body text-[13px] text-muted-text whitespace-nowrap">
                        {order.date}
                      </td>
                      <td className="px-4 py-4 font-body text-[14px] text-on-surface">
                        {order.itemsSummary}
                      </td>
                      <td
                        className={`px-4 py-4 font-body text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap ${
                          order.status === 'Delivered' || order.status === 'Shipped'
                            ? 'text-success'
                            : 'text-accent-deep'
                        }`}
                      >
                        {order.status}
                      </td>
                      <td className="px-4 py-4 font-mono text-[13px] font-medium text-on-surface text-right tabular-nums">
                        ${order.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
