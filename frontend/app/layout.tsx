import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Startup Benefits Platform',
  description: 'Exclusive deals and benefits for early-stage startups',
  keywords: ['startup', 'benefits', 'saas', 'deals', 'founders', 'indie hackers'],
  authors: [{ name: 'Startup Benefits Team' }],
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://startup-benefits.example.com',
    title: 'Startup Benefits Platform',
    description: 'Exclusive deals and benefits for early-stage startups',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Startup Benefits Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Startup Benefits Platform',
    description: 'Exclusive deals and benefits for early-stage startups',
    images: ['/og-image.png'],
  },
};

import SiteHeader from '@/components/layout/SiteHeader';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-white">
            <SiteHeader />
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}