import Link from 'next/link';
import Image from 'next/image';
import type { Lang, IndustryCard } from '@/lib/types';
import styles from './HomeIndustries.module.css';

const headings: Record<Lang, string> = {
  EN: 'Industries & Applications', DE: 'Branchen & Anwendungen', ES: 'Industrias y Aplicaciones',
  TR: 'Sektörler & Uygulamalar', FR: 'Industries & Applications',
};

const viewAll: Record<Lang, string> = {
  EN: 'View all', DE: 'Alle anzeigen', ES: 'Ver todos', TR: 'Tümünü gör', FR: 'Voir tout',
};

interface Props { industries: IndustryCard[]; lang: Lang }

export default function HomeIndustries({ industries, lang }: Props) {
  if (!industries.length) return null;

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2>{headings[lang]}</h2>
          <Link href={`/${lang.toLowerCase()}/Industry`} className={styles.viewAll}>
            {viewAll[lang]}
          </Link>
        </div>
        <div className={styles.grid}>
          {industries.map((ind) => (
            <Link
              key={ind.slug}
              href={`/${lang.toLowerCase()}/industry/${ind.slug}`}
              className={styles.card}
            >
              <div className={styles.imgWrap}>
                <Image
                  src={ind.image}
                  alt={ind.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 300px"
                  className={styles.img}
                />
                <div className={styles.overlay} />
              </div>
              <div className={styles.content}>
                <h3>{ind.title}</h3>
                {ind.description && <p>{ind.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
