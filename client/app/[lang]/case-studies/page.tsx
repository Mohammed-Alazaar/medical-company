import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getCaseStudies } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }
const headings: Record<Lang, string> = { EN: 'Case Studies', DE: 'Fallstudien', ES: 'Estudios de Caso', TR: 'Vaka Çalışmaları', FR: 'Études de Cas' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang]} | [YOUR BRAND NAME]` };
}

export default async function CaseStudiesPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();
  const langKey = lang.toLowerCase();

  const { caseStudies } = await getCaseStudies(lang).catch(() => ({ caseStudies: [] }));

  const readMore: Record<Lang, string> = { EN: 'Read more', DE: 'Mehr lesen', ES: 'Leer más', TR: 'Devamını oku', FR: 'Lire la suite' };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>
        {caseStudies.length === 0 ? (
          <p className={styles.empty}>No case studies available yet.</p>
        ) : (
          <div className={styles.grid}>
            {caseStudies.map((cs: any) => {
              const tr = cs.translations?.[langKey] || cs.translations?.en;
              if (!tr) return null;
              return (
                <Link key={cs._id} href={`/${lang.toLowerCase()}/case-studies/${tr.slug || cs._id}`} className={styles.card}>
                  {cs.thumbnail && (
                    <div className={styles.imgWrap}>
                      <Image src={cs.thumbnail} alt={tr.title} fill sizes="(max-width:768px) 100vw, 400px" className={styles.img} />
                    </div>
                  )}
                  <div className={styles.body}>
                    <h2>{tr.title}</h2>
                    {tr.summary && <p>{tr.summary}</p>}
                    <span className={styles.readMore}>{readMore[lang]} →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
