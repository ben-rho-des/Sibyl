import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sibyl - Spiritual Guide',
  description: 'A spiritual guide app for psychedelic preparation, journeying, and integration',
  keywords: ['spiritual', 'psychedelic', 'integration', 'journaling', 'mindfulness'],
  authors: [{ name: 'Sibyl Team' }],
  openGraph: {
    title: 'Sibyl - Spiritual Guide',
    description: 'A spiritual guide app for psychedelic preparation, journeying, and integration',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
