import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { LangProvider } from '@/lib/langContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getNavProducts } from '@/lib/api';

interface Props {
  children: React.ReactNode;
  params: { lang: string };
}

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang: lang.toLowerCase() }));
}

export default async function LangLayout({ children, params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const navProducts = await getNavProducts(lang).catch(() => []);

  return (
    <LangProvider lang={lang}>
      <Navbar lang={lang} navProducts={navProducts} />
      <main>{children}</main>
      <Footer lang={lang} />
    </LangProvider>
  );
}
