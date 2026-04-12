import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getArticles } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string }; searchParams: { page?: string; category?: string } }

const headings: Record<Lang, string> = { EN: 'Articles', DE: 'Artikel', ES: 'Artículos', TR: 'Makaleler', FR: 'Articles' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Articles'} | [YOUR BRAND NAME]` };
}

export default async function ArticlesPage({ params, searchParams }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();
  const langKey = lang.toLowerCase();

  const page = parseInt(searchParams.page || '1');
  const category = searchParams.category;

  const data = await getArticles(lang, page, category).catch(() => ({
    articles: [], totalPages: 1, currentPage: 1,
  }));

  const readMore: Record<Lang, string> = { EN: 'Read more', DE: 'Mehr lesen', ES: 'Leer más', TR: 'Devamını oku', FR: 'Lire la suite' };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>

        {data.articles.length === 0 ? (
          <p className={styles.empty}>No articles available in this language yet.</p>
        ) : (
          <div className={styles.grid}>
            {data.articles.map((article) => {
              const tr = article.translations?.[langKey] || article.translations?.en;
              if (!tr) return null;
              return (
                <Link key={article._id} href={`/${lang.toLowerCase()}/Articles/${tr.slug}`} className={styles.card}>
                  {article.thumbnail && (
                    <div className={styles.imgWrap}>
                      <Image src={article.thumbnail} alt={tr.title} fill sizes="(max-width:768px) 100vw, 380px" className={styles.img} />
                    </div>
                  )}
                  <div className={styles.body}>
                    {article.category && <span className={styles.category}>{article.category}</span>}
                    <h2>{tr.title}</h2>
                    {tr.summary && <p>{tr.summary}</p>}
                    <span className={styles.readMore}>{readMore[lang]} →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className={styles.pagination}>
            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/${lang.toLowerCase()}/Articles?page=${p}${category ? `&category=${category}` : ''}`}
                className={`${styles.pageBtn} ${p === data.currentPage ? styles.active : ''}`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
