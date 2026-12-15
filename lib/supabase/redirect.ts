export function getSafeRedirectPath(value: unknown, fallback = '/account') {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return fallback;
  }

  try {
    const destination = new URL(value, 'https://perfumepaglu.invalid');
    if (destination.origin !== 'https://perfumepaglu.invalid') return fallback;
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}