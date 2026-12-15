'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, registerUser, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [loginEmail, setLoginEmail] = useState('aarav.mehta@example.com');
  const [loginPassword, setLoginPassword] = useState('••••••••');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      showToast('Please enter your email and password');
      return;
    }
    signIn(loginEmail);
    router.push('/account');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || regPassword.length < 4) {
      showToast('Please complete all registration fields');
      return;
    }
    registerUser(regName, regEmail);
    router.push('/account');
  };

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
            href="/"
            className="font-body text-[12px] font-semibold uppercase tracking-widest text-muted-text hover:text-on-surface whitespace-nowrap"
          >
            Return to Storefront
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
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 border-b border-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => setMode('login')}
              className={`pb-3 border-b-2 font-body text-[13px] font-bold uppercase tracking-widest transition-colors ${
                mode === 'login'
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-muted-text hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => setMode('register')}
              className={`pb-3 border-b-2 font-body text-[13px] font-bold uppercase tracking-widest transition-colors ${
                mode === 'register'
                  ? 'border-primary text-on-surface'
                  : 'border-transparent text-muted-text hover:text-on-surface'
              }`}
            >
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Email Address
                </span>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="collector@perfumepaglu.com"
                  className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-body text-[12px] font-semibold text-on-surface">
                    Password
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Demo collector password pre-filled for sign in')
                    }
                    className="font-body text-[13px] text-muted-text hover:text-on-surface"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <button
                type="submit"
                className="w-full py-3.5 mt-1 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section transition-colors"
              >
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Email Address
                </span>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-[12px] font-semibold text-on-surface">
                  Password
                </span>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="px-3.5 py-2.5 bg-surface-bright border border-outline-variant rounded-xs font-body text-[14px] text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <button
                type="submit"
                className="w-full py-3.5 mt-1 bg-primary text-on-primary rounded-xs font-body text-[13px] font-bold uppercase tracking-widest hover:bg-dark-section transition-colors"
              >
                Create Account
              </button>
            </form>
          )}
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
