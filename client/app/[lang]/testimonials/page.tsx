import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getTestimonials } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Testimonials', DE: 'Referenzen', ES: 'Testimonios', TR: 'Referanslar', FR: 'Témoignages' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Testimonials'} | Rhazes Healthcare` };
}

export default async function TestimonialsPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { testimonials } = await getTestimonials(lang).catch(() => ({ testimonials: [] }));

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>
        {testimonials.length === 0 ? (
          <p className={styles.empty}>No testimonials available yet.</p>
        ) : (
          <div className={styles.grid}>
            {testimonials.map((t: any) => (
              <div key={t._id} className={styles.card}>
                {t.rating && (
                  <div className={styles.stars}>{'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}</div>
                )}
                <p className={styles.content}>{t.content?.[lang] || t.content?.EN || ''}</p>
                <div className={styles.author}>
                  {t.avatar && <img src={t.avatar} alt={t.name} className={styles.avatar} />}
                  <div>
                    <strong>{t.name}</strong>
                    {(t.role || t.company) && <span>{[t.role, t.company].filter(Boolean).join(', ')}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
