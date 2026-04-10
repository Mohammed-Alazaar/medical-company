import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getHomePageData } from '@/lib/api';
import HomeHero from '@/components/home/HomeHero';
import HomeProducts from '@/components/home/HomeProducts';
import HomeArticles from '@/components/home/HomeArticles';
import HomeIndustries from '@/components/home/HomeIndustries';
import HomeAbout from '@/components/home/HomeAbout';

interface Props { params: { lang: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  const titles: Record<Lang, string> = {
    EN: 'DragLab | Laboratory Equipment Manufacturer',
    DE: 'DragLab | Hersteller von Laborgeräten',
    ES: 'DragLab | Fabricante de Equipos de Laboratorio',
    TR: 'DragLab | Laboratuvar Ekipmanları Üreticisi',
    FR: 'DragLab | Fabricant d\'Équipements de Laboratoire',
  };
  return {
    title: titles[lang] || titles.EN,
    description: 'High-quality incubators, drying ovens, water stills, and water baths for global laboratories.',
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
      <HomeProducts products={data.products} lang={lang} />
      <HomeIndustries industries={data.industryCards} lang={lang} />
      <HomeArticles articles={data.articles} lang={lang} />
      <HomeAbout lang={lang} />
    </>
  );
}
