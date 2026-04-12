import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rhazes Healthcare | Surgical Instruments',
  description: 'Manufacturer and global supplier of high-quality surgical instruments from Sialkot, Pakistan.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
