import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PERFUMEPAGLU — Find Your Next Obsession',
  description:
    'Curated Middle Eastern and Arabian fragrance discovery. Shop full collector flacons and hand-filled 5ml, 10ml, and 30ml glass decants.',
  openGraph: {
    title: 'PERFUMEPAGLU — Find Your Next Obsession',
    description:
      'Curated Middle Eastern and Arabian fragrance discovery. Shop full collector flacons and hand-filled glass decants.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PERFUMEPAGLU — Find Your Next Obsession',
    description:
      'Curated Middle Eastern and Arabian fragrance discovery. Shop full collector flacons and hand-filled glass decants.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${dmSans.variable}`}
    >
      <body suppressHydrationWarning className="bg-surface text-on-surface font-body antialiased min-h-screen">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
