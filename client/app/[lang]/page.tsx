import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getHomePageData } from '@/lib/api';
import { BRAND } from '@/lib/site-config';
import HomeHero from '@/components/home/HomeHero';
import HomeProducts from '@/components/home/HomeProducts';
import HomeArticles from '@/components/home/HomeArticles';
import HomeIndustries from '@/components/home/HomeIndustries';
import HomeAbout from '@/components/home/HomeAbout';
import HomeBanner from '@/components/home/HomeBanner';

interface Props { params: { lang: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  const titles: Record<Lang, string> = {
    EN: `${BRAND} | B2B Surgical Instruments Supplier`,
    DE: `${BRAND} | B2B-Lieferant für Chirurgische Instrumente`,
    ES: `${BRAND} | Proveedor B2B de Instrumentos Quirúrgicos`,
    TR: `${BRAND} | B2B Cerrahi Alet Tedarikçisi`,
    FR: `${BRAND} | Fournisseur B2B d'Instruments Chirurgicaux`,
  };
  return {
    title: titles[lang] || titles.EN,
    description: 'Global B2B supplier of professional-grade surgical instruments. ISO 9001 · ISO 13485 · CE Marked. Bulk orders, OEM & private label.',
    alternates: {
      languages: Object.fromEntries(
        SUPPORTED_LANGS.map((l) => [l.toLowerCase(), `/${l.toLowerCase()}`])
      ),
    },
  };
}

export default async function HomePage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const data = await getHomePageData(lang).catch(() => ({
    products: [],
    slides: [],
    articles: [],
    industryCards: [],
  }));

  return (
    <>
      <HomeHero slides={data.slides} lang={lang} />
      <HomeBanner lang={lang} />
      <HomeProducts products={data.products} lang={lang} />
      <HomeIndustries industries={data.industryCards} lang={lang} />
      <HomeArticles articles={data.articles} lang={lang} />
      <HomeAbout lang={lang} />
    </>
  );
}
