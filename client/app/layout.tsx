import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '[YOUR BRAND NAME] | Surgical Instruments',
  description: 'Global B2B supplier of professional-grade surgical instruments. ISO 9001 · ISO 13485 · CE Marked.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
