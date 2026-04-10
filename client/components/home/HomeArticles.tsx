import Link from 'next/link';
import Image from 'next/image';
import type { Lang, Article } from '@/lib/types';
import styles from './HomeArticles.module.css';

const headings: Record<Lang, string> = {
  EN: 'Latest Articles', DE: 'Neueste Artikel', ES: 'Últimos Artículos',
  TR: 'Son Makaleler', FR: 'Derniers Articles',
};

const readMore: Record<Lang, string> = {
  EN: 'Read more', DE: 'Mehr lesen', ES: 'Leer más', TR: 'Devamını oku', FR: 'Lire la suite',
};

interface Props { articles: Article[]; lang: Lang }

export default function HomeArticles({ articles, lang }: Props) {
  if (!articles.length) return null;
  const langKey = lang.toLowerCase();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <h2>{headings[lang]}</h2>
          <Link href={`/${lang.toLowerCase()}/Articles`} className={styles.viewAll}>
            {lang === 'DE' ? 'Alle anzeigen' : lang === 'ES' ? 'Ver todos' : lang === 'TR' ? 'Tümünü gör' : lang === 'FR' ? 'Voir tout' : 'View all'}
          </Link>
        </div>
        <div className={styles.grid}>
          {articles.slice(0, 6).map((article) => {
            const tr = article.translations?.[langKey] || article.translations?.en;
            if (!tr) return null;
            return (
              <Link
                key={article._id}
                href={`/${lang.toLowerCase()}/articles/${tr.slug}`}
                className={styles.card}
              >
                {article.thumbnail && (
                  <div className={styles.imgWrap}>
                    <Image
                      src={article.thumbnail}
                      alt={tr.title}
                      fill
                      sizes="(max-width:768px) 100vw, 340px"
                      className={styles.img}
                    />
                  </div>
                )}
                <div className={styles.body}>
                  {article.category && <span className={styles.category}>{article.category}</span>}
                  <h3>{tr.title}</h3>
                  {tr.summary && <p>{tr.summary}</p>}
                  <span className={styles.readMore}>{readMore[lang]} →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
