import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getKnowledgeBase } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string; category: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  const label = decodeURIComponent(params.category);
  return { title: `${label} | Knowledge Base | [YOUR BRAND NAME]` };
}

export default async function KnowledgeBaseCategoryPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const category = decodeURIComponent(params.category);
  const { faqs, categories } = await getKnowledgeBase(lang).catch(() => ({ faqs: [] as any[], categories: [] as string[] }));

  const filtered = faqs.filter((f: any) => f.category === category);
  if (filtered.length === 0 && !categories.includes(category)) notFound();

  const headings: Record<Lang, string> = {
    EN: 'Knowledge Base', DE: 'Wissensdatenbank', ES: 'Base de Conocimiento',
    TR: 'Bilgi Tabanı', FR: 'Base de Connaissances',
  };
  const allLabel: Record<Lang, string> = {
    EN: 'All Topics', DE: 'Alle Themen', ES: 'Todos los temas',
    TR: 'Tüm Konular', FR: 'Tous les sujets',
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href={`/${lang.toLowerCase()}`}>Home</Link>
          <span aria-hidden>›</span>
          <Link href={`/${lang.toLowerCase()}/knowledge-base`}>{headings[lang]}</Link>
          <span aria-hidden>›</span>
          <span>{category}</span>
        </nav>

        <h1 className={styles.heading}>{category}</h1>

        {/* Category sidebar */}
        {categories.length > 1 && (
          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <p className={styles.sidebarTitle}>{allLabel[lang]}</p>
              <ul>
                <li>
                  <Link href={`/${lang.toLowerCase()}/knowledge-base`} className={styles.catLink}>
                    {allLabel[lang]}
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat}>
                    <Link
                      href={`/${lang.toLowerCase()}/knowledge-base/${encodeURIComponent(cat)}`}
                      className={`${styles.catLink} ${cat === category ? styles.active : ''}`}
                    >
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>

            <div className={styles.content}>
              <FAQList faqs={filtered} lang={lang} />
            </div>
          </div>
        )}

        {categories.length <= 1 && <FAQList faqs={filtered} lang={lang} />}

        {filtered.length === 0 && (
          <p className={styles.empty}>No FAQs found in this category.</p>
        )}
      </div>
    </div>
  );
}

function FAQList({ faqs, lang }: { faqs: any[]; lang: Lang }) {
  return (
    <div className={styles.faqList}>
      {faqs.map((faq: any) => (
        <details key={faq._id} className={styles.faqItem}>
          <summary>{faq.question?.[lang] || faq.question?.EN || ''}</summary>
          <div
            className={styles.answer}
            dangerouslySetInnerHTML={{ __html: faq.answer?.[lang] || faq.answer?.EN || '' }}
          />
        </details>
      ))}
    </div>
  );
}
