import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import StaticPageLayout from '@/components/StaticPageLayout';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Terms & Conditions', DE: 'Allgemeine Geschäftsbedingungen', ES: 'Términos y Condiciones', TR: 'Şartlar ve Koşullar', FR: 'Conditions Générales' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Terms & Conditions'} | [YOUR BRAND NAME]` };
}

export default async function TermConditionPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010';
  let data: any = {};
  try {
    const res = await fetch(`${apiBase}/api/page/TermCondition?lang=${lang}`, { next: { revalidate: 3600 } });
    if (res.ok) data = await res.json();
  } catch { /* use fallback */ }

  const sections: Array<{ title: string; body: string }> = data.content?.sections || [];

  return (
    <StaticPageLayout title={data.content?.pageTitle || headings[lang]}>
      {sections.length > 0 ? (
        sections.map((s, i) => (
          <section key={i}>
            <h2>{s.title}</h2>
            <div dangerouslySetInnerHTML={{ __html: s.body ?? '' }} />
          </section>
        ))
      ) : (
        <p>Content loading...</p>
      )}
    </StaticPageLayout>
  );
}
