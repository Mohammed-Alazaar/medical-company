import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getIndustries } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Industries & Applications', DE: 'Branchen & Anwendungen', ES: 'Industrias y Aplicaciones', TR: 'Sektörler & Uygulamalar', FR: 'Industries & Applications' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Industries'} | [YOUR BRAND NAME]` };
}

export default async function IndustryPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { industries } = await getIndustries(lang).catch(() => ({ industries: [] }));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>
        <div className={styles.grid}>
          {industries.map((ind) => {
            const block = ind.Language?.[lang]?.[0] || {} as NonNullable<typeof ind.Language[typeof lang]>[number];
            const image = ind.sharedImages?.introImage || ind.sharedImages?.slideImage || '';
            return (
              <Link key={ind.slug} href={`/${lang.toLowerCase()}/industry/${ind.slug}`} className={styles.card}>
                {image && (
                  <div className={styles.imgWrap}>
                    <Image src={image} alt={block.slideTitle || ind.slug} fill sizes="(max-width:768px) 100vw, 400px" className={styles.img} />
                    <div className={styles.overlay} />
                  </div>
                )}
                <div className={styles.info}>
                  <h2>{block.slideTitle || ind.slug}</h2>
                  {block.slideDesc && <p>{block.slideDesc}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
