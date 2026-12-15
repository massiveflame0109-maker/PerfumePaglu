import type {NextConfig} from 'next';

const supabaseImageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;
const supabaseRemotePatterns: NonNullable<
  NonNullable<NextConfig['images']>['remotePatterns']
> = supabaseImageUrl
  ? [
      {
        protocol: supabaseImageUrl.protocol === 'http:' ? 'http' : 'https',
        hostname: supabaseImageUrl.hostname,
        port: supabaseImageUrl.port,
        pathname: '/storage/v1/object/public/product-images/**',
      },
    ]
  : [];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
      ...supabaseRemotePatterns,
    ],
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
