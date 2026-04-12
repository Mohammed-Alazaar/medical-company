import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getCaseStudyBySlug } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  const langKey = lang.toLowerCase();
  try {
    const { caseStudy } = await getCaseStudyBySlug(lang, params.slug);
    const tr = caseStudy.translations?.[langKey] || caseStudy.translations?.en;
    return {
      title: tr?.title ? `${tr.title} | [YOUR BRAND NAME]` : '[YOUR BRAND NAME]',
      description: tr?.summary || '',
    };
  } catch {
    return { title: '[YOUR BRAND NAME]' };
  }
}

export default async function CaseStudyDetailPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();
  const langKey = lang.toLowerCase();

  let caseStudy: any;
  try {
    ({ caseStudy } = await getCaseStudyBySlug(lang, params.slug));
  } catch {
    notFound();
  }

  const tr = caseStudy.translations?.[langKey] || caseStudy.translations?.en;
  if (!tr) notFound();

  const backLabel: Record<Lang, string> = {
    EN: 'All Case Studies', DE: 'Alle Fallstudien', ES: 'Todos los estudios',
    TR: 'Tüm vaka çalışmaları', FR: 'Toutes les études de cas',
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>Home</Link>
          <span aria-hidden>›</span>
          <Link href={`/${lang.toLowerCase()}/case-studies`}>
            {lang === 'DE' ? 'Fallstudien' : lang === 'ES' ? 'Estudios de Caso'
              : lang === 'TR' ? 'Vaka Çalışmaları' : lang === 'FR' ? 'Études de Cas' : 'Case Studies'}
          </Link>
          <span aria-hidden>›</span>
          <span>{tr.title}</span>
        </nav>

        <article className={styles.article}>
          <header className={styles.header}>
            <h1>{tr.title}</h1>
          </header>

          {caseStudy.thumbnail && (
            <div className={styles.heroImg}>
              <Image
                src={caseStudy.thumbnail}
                alt={tr.title}
                fill
                priority
                sizes="(max-width:768px) 100vw, 900px"
                className={styles.img}
              />
            </div>
          )}

          {tr.summary && (
            <p className={styles.summary}>{tr.summary}</p>
          )}

          <div
            className={styles.body}
            dangerouslySetInnerHTML={{ __html: tr.body || '' }}
          />
        </article>

        <Link href={`/${lang.toLowerCase()}/case-studies`} className={styles.back}>
          ← {backLabel[lang]}
        </Link>
      </div>
    </div>
  );
}
