import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getArticleBySlug } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  const langKey = lang.toLowerCase();
  try {
    const { article } = await getArticleBySlug(lang, params.slug);
    const tr = article.translations?.[langKey] || article.translations?.en;
    return { title: tr?.title ? `${tr.title} | Rhazes Healthcare` : 'Rhazes Healthcare', description: tr?.summary };
  } catch {
    return { title: 'Rhazes Healthcare' };
  }
}

export default async function ArticleDetailPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();
  const langKey = lang.toLowerCase();

  let article: any;
  try {
    ({ article } = await getArticleBySlug(lang, params.slug));
  } catch {
    notFound();
  }

  const tr = article.translations?.[langKey] || article.translations?.en;
  if (!tr) notFound();

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>Home</Link>
          <span aria-hidden>›</span>
          <Link href={`/${lang.toLowerCase()}/Articles`}>{lang === 'DE' ? 'Artikel' : lang === 'ES' ? 'Artículos' : lang === 'TR' ? 'Makaleler' : lang === 'FR' ? 'Articles' : 'Articles'}</Link>
          <span aria-hidden>›</span>
          <span>{tr.title}</span>
        </nav>

        <article className={styles.article}>
          <header className={styles.header}>
            {article.category && <span className={styles.category}>{article.category}</span>}
            <h1>{tr.title}</h1>
            {article.author && <p className={styles.author}>{lang === 'DE' ? 'Von' : lang === 'ES' ? 'Por' : lang === 'TR' ? 'Yazan' : lang === 'FR' ? 'Par' : 'By'} {article.author}</p>}
          </header>

          {article.thumbnail && (
            <div className={styles.heroImg}>
              <Image src={article.thumbnail} alt={tr.title} fill priority sizes="(max-width:768px) 100vw, 900px" className={styles.img} />
            </div>
          )}

          {tr.summary && <p className={styles.summary}>{tr.summary}</p>}

          <div className={styles.body} dangerouslySetInnerHTML={{ __html: tr.body || '' }} />
        </article>

        <Link href={`/${lang.toLowerCase()}/Articles`} className={styles.back}>
          ← {lang === 'DE' ? 'Alle Artikel' : lang === 'ES' ? 'Todos los artículos' : lang === 'TR' ? 'Tüm makaleler' : lang === 'FR' ? 'Tous les articles' : 'All articles'}
        </Link>
      </div>
    </div>
  );
}
