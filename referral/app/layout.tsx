import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { StoreProvider } from '@/lib/store';
import './globals.css';

export const metadata: Metadata = {
  title: 'Referral and agent portal | Begi Paramount',
  description: 'Send clients to Begi companies, follow each one and get paid your commission.',
  robots: { index: false, follow: false },
  icons: { icon: '/referral/brand/begi-paramount-mark.svg' },
};
export const viewport: Viewport = { themeColor: '#13234a' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-NG"><body><StoreProvider>{children}</StoreProvider></body></html>;
}
