'use client';

import React, { useActionState } from 'react';
import Link from 'next/link';
import { updatePasswordAction } from '../actions';

export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState(updatePasswordAction, {});

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="font-headline text-[24px] md:text-[28px] font-semibold tracking-widest uppercase text-on-surface"
          >
            PERFUMEPAGLU
          </Link>
          <Link
            href="/login"
            className="font-body text-[12px] font-semibold uppercase tracking-widest text-muted-text hover:text-on-surface whitespace-nowrap"
          >
            Return to Sign In
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 md:px-6 py-16">
        <div className="w-full max-w-md bg-surface-bright border border-outline-variant rounded-sm p-8 flex flex-col gap-6">
          <div className="text-center">
            <p className="font-body text-[11px] font-semibold uppercase tracking-widest text-accent-deep">
              Collector Access
            </p>
            <h1 className="font-headline text-[36px] leading-[42px] font-semibold text-on-surface mt-1">
              Choose a New Password
            </h1>
          </div>

          <form action={action} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-[12px] font-semibold text-on-surface">
                New Password
              </span>
              <input
                type="password"
                name="password"
                minLength={8}
                required
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <button
              type="submit"
              disabled={pending}
              className="w-full py-3.5 mt-1 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section transition-colors"
            >
              {pending ? 'Updating...' : 'Update Password'}
            </button>
            {(state.error || state.message) && (
              <p
                role="status"
                aria-live="polite"
                className={`font-body text-[13px] ${state.error ? 'text-error' : 'text-success'}`}
              >
                {state.error || state.message}
              </p>
            )}
          </form>
        </div>
      </main>

      <footer className="border-t border-outline-variant py-6 text-center">
        <p className="font-body text-[13px] text-muted-text">
          © 2026 PERFUMEPAGLU. Portfolio Demonstration.
        </p>
      </footer>
    </div>
  );
}