import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'About Us', DE: 'Über Uns', ES: 'Sobre Nosotros', TR: 'Hakkımızda', FR: 'À Propos de Nous' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'About Us'} | DragLab` };
}

const content: Record<Lang, { intro: string; mission: string; vision: string }> = {
  EN: {
    intro: 'DragLab is a manufacturer and global supplier of general laboratory equipment for research institutions, industrial laboratories, and healthcare facilities. Our products are designed to support laboratory professionals with precision and reliability.',
    mission: 'We aim to empower professionals in science and healthcare with advanced, reliable, and user-friendly equipment, driving progress and improving outcomes worldwide.',
    vision: 'To be a global leader in laboratory and medical equipment, known for innovation, quality, and customer-focused approach.',
  },
  DE: {
    intro: 'DragLab ist ein Hersteller und globaler Anbieter von allgemeiner Laborausrüstung für Forschungseinrichtungen, industrielle Labore und Gesundheitseinrichtungen.',
    mission: 'Wir möchten Fachleute in Wissenschaft und Gesundheitswesen mit fortschrittlichen, zuverlässigen Geräten ausstatten.',
    vision: 'Weltweit führend in Labor- und Medizintechnik zu werden, bekannt für Innovation, Qualität und Kundenorientierung.',
  },
  ES: {
    intro: 'DragLab es un fabricante y proveedor global de equipos de laboratorio general para instituciones de investigación, laboratorios industriales y centros de atención médica.',
    mission: 'Nuestro objetivo es empoderar a los profesionales de la ciencia y la salud con equipos avanzados, confiables y fáciles de usar.',
    vision: 'Ser un líder global en equipos de laboratorio y médicos, reconocidos por nuestra innovación, calidad y enfoque en el cliente.',
  },
  TR: {
    intro: 'DragLab, araştırma kurumları, endüstriyel laboratuvarlar ve sağlık tesisleri için genel laboratuvar ekipmanlarının üreticisi ve küresel tedarikçisidir.',
    mission: 'Bilim ve sağlık profesyonellerini gelişmiş, güvenilir ekipmanlarla güçlendirmeyi hedefliyoruz.',
    vision: 'Yenilik, kalite ve müşteri odaklı yaklaşımıyla laboratuvar ve tıbbi ekipmanlarda küresel lider olmak.',
  },
  FR: {
    intro: "DragLab est un fabricant et fournisseur mondial d'équipements de laboratoire général pour les institutions de recherche, les laboratoires industriels et les établissements de santé.",
    mission: "Nous visons à autonomiser les professionnels de la science et des soins de santé avec des équipements avancés, fiables et conviviaux.",
    vision: "Être un leader mondial dans les équipements de laboratoire et médicaux, connu pour l'innovation, la qualité et l'approche axée sur le client.",
  },
};

const labels: Record<Lang, { mission: string; vision: string }> = {
  EN: { mission: 'Our Mission', vision: 'Our Vision' },
  DE: { mission: 'Unsere Mission', vision: 'Unsere Vision' },
  ES: { mission: 'Nuestra Misión', vision: 'Nuestra Visión' },
  TR: { mission: 'Misyonumuz', vision: 'Vizyonumuz' },
  FR: { mission: 'Notre Mission', vision: 'Notre Vision' },
};

export default function AboutPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const c = content[lang] || content.EN;
  const l = labels[lang] || labels.EN;

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>{headings[lang]}</h1>
          <p>{c.intro}</p>
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.cards}>
          <div className={styles.card}>
            <div className={styles.cardIcon}>🎯</div>
            <h2>{l.mission}</h2>
            <p>{c.mission}</p>
          </div>
          <div className={styles.card}>
            <div className={styles.cardIcon}>🌍</div>
            <h2>{l.vision}</h2>
            <p>{c.vision}</p>
          </div>
        </div>

        {/* Certifications */}
        <section className={styles.certs}>
          <h2>{lang === 'DE' ? 'Zertifikate & Qualifikationen' : lang === 'ES' ? 'Certificados y Calificaciones' : lang === 'TR' ? 'Sertifikalar & Nitelikler' : lang === 'FR' ? 'Certifications & Qualifications' : 'Certifications & Qualifications'}</h2>
          <div className={styles.certBadges}>
            {['ISO 9001', 'CE Mark', 'ISO 13485', 'IVD'].map((cert) => (
              <div key={cert} className={styles.badge}>{cert}</div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
