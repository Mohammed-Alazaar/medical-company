import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getKnowledgeBase } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Knowledge Base', DE: 'Wissensdatenbank', ES: 'Base de Conocimiento', TR: 'Bilgi Tabanı', FR: 'Base de Connaissances' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Knowledge Base'} | Rhazes Healthcare` };
}

export default async function KnowledgeBasePage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { faqs, categories } = await getKnowledgeBase(lang).catch(() => ({ faqs: [], categories: [] }));

  const grouped = categories.length > 0
    ? categories.map((cat) => ({ category: cat, items: faqs.filter((f: any) => f.category === cat) }))
    : [{ category: null, items: faqs }];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>
        {grouped.map(({ category, items }) => (
          <section key={category || 'all'} className={styles.section}>
            {category && <h2 className={styles.categoryTitle}>{category}</h2>}
            <div className={styles.faqList}>
              {items.map((faq: any) => (
                <details key={faq._id} className={styles.faqItem}>
                  <summary>{faq.question?.[lang] || faq.question?.EN || ''}</summary>
                  <div className={styles.answer} dangerouslySetInnerHTML={{ __html: faq.answer?.[lang] || faq.answer?.EN || '' }} />
                </details>
              ))}
            </div>
          </section>
        ))}
        {faqs.length === 0 && <p className={styles.empty}>No FAQs available yet.</p>}
      </div>
    </div>
  );
}
