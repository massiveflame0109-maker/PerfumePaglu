export const ADMIN_EMAIL = 'massiveflame0109@gmail.com';

export function isAdminEmail(email: string | null | undefined): boolean {
  return email?.trim().toLowerCase() === ADMIN_EMAIL;
}
