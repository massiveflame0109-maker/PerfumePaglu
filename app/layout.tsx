import type { Metadata } from 'next';
import { Cormorant, Lato, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreProvider';

const cormorant = Cormorant({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['300', '400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-source-code-pro',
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
      className={`${cormorant.variable} ${lato.variable} ${sourceCodePro.variable}`}
    >
      <body suppressHydrationWarning className="bg-surface text-on-surface font-body antialiased min-h-screen">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
