'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { getSafeRedirectPath } from '@/lib/supabase/redirect';

export interface AuthActionState {
  error?: string;
  message?: string;
}

function authUnavailable(): AuthActionState {
  return {
    error: 'Authentication is not configured. Add the Supabase project URL and publishable key to .env.local.',
  };
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const nextPath = getSafeRedirectPath(formData.get('next'));

  if (!email || !password) return { error: 'Enter your email address and password.' };
  if (!isSupabaseConfigured()) return authUnavailable();

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  redirect(nextPath);
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  if (!name || !email || password.length < 8) {
    return { error: 'Enter your name, a valid email, and a password of at least 8 characters.' };
  }
  if (!isSupabaseConfigured()) return authUnavailable();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      emailRedirectTo: `${siteUrl}/auth/callback?next=/account`,
    },
  });

  if (error) return { error: error.message };
  if (!data.session) {
    return { message: 'Check your email to confirm your account, then sign in.' };
  }

  redirect('/account');
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') || '').trim();
  if (!email) return { error: 'Enter the email address for your account.' };
  if (!isSupabaseConfigured()) return authUnavailable();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/login/reset`,
  });

  if (error) return { error: error.message };
  return { message: 'If an account exists for that email, a password reset link is on its way.' };
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const password = String(formData.get('password') || '');
  if (password.length < 8) {
    return { error: 'Choose a password with at least 8 characters.' };
  }
  if (!isSupabaseConfigured()) return authUnavailable();

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  redirect('/account');
}