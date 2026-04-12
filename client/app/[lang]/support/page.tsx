import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { getSupport } from '@/lib/api';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'Support Center', DE: 'Support-Center', ES: 'Centro de Soporte', TR: 'Destek Merkezi', FR: 'Centre de Support' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'Support'} | Rhazes Healthcare` };
}

export default async function SupportPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const { faqs } = await getSupport(lang).catch(() => ({ faqs: [] }));

  const links = [
    { href: `/${lang.toLowerCase()}/technical-service`, label: lang === 'DE' ? 'Technischer Service' : lang === 'ES' ? 'Servicio Técnico' : lang === 'TR' ? 'Teknik Servis' : lang === 'FR' ? 'Service Technique' : 'Technical Service', icon: '🔧' },
    { href: `/${lang.toLowerCase()}/WarrantyRegistration`, label: lang === 'DE' ? 'Garantieregistrierung' : lang === 'ES' ? 'Registro de Garantía' : lang === 'TR' ? 'Garanti Kaydı' : lang === 'FR' ? 'Enregistrement de Garantie' : 'Warranty Registration', icon: '🛡️' },
    { href: `/${lang.toLowerCase()}/Downloads`, label: lang === 'DE' ? 'Download-Center' : lang === 'ES' ? 'Descargas' : lang === 'TR' ? 'İndirmeler' : lang === 'FR' ? 'Téléchargements' : 'Downloads', icon: '📥' },
    { href: `/${lang.toLowerCase()}/Contactus`, label: lang === 'DE' ? 'Kontakt' : lang === 'ES' ? 'Contáctanos' : lang === 'TR' ? 'İletişim' : lang === 'FR' ? 'Contactez-nous' : 'Contact Us', icon: '✉️' },
    { href: `/${lang.toLowerCase()}/knowledge-base`, label: lang === 'DE' ? 'Wissensdatenbank' : lang === 'ES' ? 'Base de Conocimiento' : lang === 'TR' ? 'Bilgi Tabanı' : lang === 'FR' ? 'Base de Connaissances' : 'Knowledge Base', icon: '📚' },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{headings[lang]}</h1>

        {/* Quick Links */}
        <div className={styles.quickLinks}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={styles.quickLink}>
              <span className={styles.icon}>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </div>

        {/* FAQs */}
        {faqs.length > 0 && (
          <section className={styles.faqs}>
            <h2>{lang === 'DE' ? 'Häufig gestellte Fragen' : lang === 'ES' ? 'Preguntas Frecuentes' : lang === 'TR' ? 'Sıkça Sorulan Sorular' : lang === 'FR' ? 'Questions Fréquentes' : 'Frequently Asked Questions'}</h2>
            <div className={styles.faqList}>
              {faqs.slice(0, 8).map((faq: any) => (
                <details key={faq._id} className={styles.faqItem}>
                  <summary>{faq.question?.[lang] || faq.question?.EN || ''}</summary>
                  <p>{faq.answer?.[lang] || faq.answer?.EN || ''}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
