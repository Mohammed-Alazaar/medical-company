import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DragLab | Laboratory Equipment',
  description: 'Manufacturer of high-quality laboratory equipment for global laboratories.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
