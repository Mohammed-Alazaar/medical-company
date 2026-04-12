import Link from 'next/link';
import { BRAND } from '@/lib/site-config';
import styles from './HomeAbout.module.css';
import type { Lang } from '@/lib/types';

const tabs: Record<Lang, Array<{ icon: string; title: string; subtitle: string; desc: string }>> = {
  EN: [
    { icon: '🏥', title: 'B2B Specialists', subtitle: 'Built for healthcare procurement.', desc: `${BRAND} supplies hospitals, medical device distributors and procurement teams worldwide. We offer volume pricing, OEM solutions and private label services for every catalogue item.` },
    { icon: '✅', title: 'Certified Quality', subtitle: 'ISO 9001 · ISO 13485 · CE Marked.', desc: 'All instruments manufactured under ISO 9001 and ISO 13485 quality management systems. CE marking ensures compliance with EU medical device regulations across regulated markets.' },
    { icon: '🌍', title: 'Global Reach', subtitle: 'Serving clients across 30+ countries.', desc: 'From single-site hospitals to national distributors — any order scale, reliable international shipping, full traceability and dedicated account management.' },
  ],
  DE: [
    { icon: '🏥', title: 'B2B-Spezialisten', subtitle: 'Für die Gesundheitsbeschaffung.', desc: `${BRAND} beliefert Krankenhäuser, Medizinproduktehändler und Beschaffungsteams weltweit mit Mengenpreisen und OEM-Lösungen.` },
    { icon: '✅', title: 'Zertifizierte Qualität', subtitle: 'ISO 9001 · ISO 13485 · CE-Kennzeichnung.', desc: 'Alle Instrumente unter ISO 9001 und ISO 13485 gefertigt. CE-Kennzeichnung für EU-Konformität.' },
    { icon: '🌍', title: 'Globale Reichweite', subtitle: 'Kunden in 30+ Ländern.', desc: 'Zuverlässiger internationaler Versand und dediziertes Account Management für alle Auftragsgrößen.' },
  ],
  ES: [
    { icon: '🏥', title: 'Especialistas B2B', subtitle: 'Para adquisición sanitaria.', desc: `${BRAND} abastece a hospitales, distribuidores y equipos de adquisición con precios por volumen, soluciones OEM y servicios de marca privada.` },
    { icon: '✅', title: 'Calidad Certificada', subtitle: 'ISO 9001 · ISO 13485 · Marcado CE.', desc: 'Instrumentos fabricados bajo ISO 9001 e ISO 13485 con marcado CE para mercados regulados.' },
    { icon: '🌍', title: 'Alcance Global', subtitle: 'Clientes en más de 30 países.', desc: 'Envío internacional confiable y gestión de cuentas dedicada para pedidos de cualquier tamaño.' },
  ],
  TR: [
    { icon: '🏥', title: 'B2B Uzmanları', subtitle: 'Sağlık tedariki için tasarlandı.', desc: `${BRAND}, dünya genelinde toplu fiyatlandırma, OEM ve özel marka hizmetleri sunmaktadır.` },
    { icon: '✅', title: 'Sertifikalı Kalite', subtitle: 'ISO 9001 · ISO 13485 · CE İşaretli.', desc: 'Tüm aletler ISO 9001 ve ISO 13485 altında üretilmekte ve CE işareti taşımaktadır.' },
    { icon: '🌍', title: 'Küresel Erişim', subtitle: '30+ ülkede müşteriler.', desc: 'Her ölçekteki sipariş için güvenilir uluslararası kargo ve özel hesap yönetimi.' },
  ],
  FR: [
    { icon: '🏥', title: 'Spécialistes B2B', subtitle: 'Pour les achats de santé.', desc: `${BRAND} approvisionne hôpitaux et distributeurs avec des prix en volume, des solutions OEM et des services de marque privée.` },
    { icon: '✅', title: 'Qualité Certifiée', subtitle: 'ISO 9001 · ISO 13485 · Marquage CE.', desc: 'Instruments fabriqués sous ISO 9001 et ISO 13485 avec marquage CE pour les marchés réglementés.' },
    { icon: '🌍', title: 'Portée Mondiale', subtitle: 'Clients dans plus de 30 pays.', desc: "Expédition internationale fiable et gestion de compte dédiée pour toutes les tailles de commandes." },
  ],
};

const headings: Record<Lang, { about: string; cta: string; ctaDesc: string }> = {
  EN: { about: 'Why Work With Us', cta: 'Ready to place an order?', ctaDesc: 'Browse our full catalogue and request a quote — our team responds within 24 hours.' },
  DE: { about: 'Warum mit uns arbeiten', cta: 'Bereit zur Bestellung?', ctaDesc: 'Durchsuchen Sie unseren Katalog und fordern Sie ein Angebot an — Antwort innerhalb von 24 Stunden.' },
  ES: { about: 'Por Qué Trabajar Con Nosotros', cta: '¿Listo para hacer un pedido?', ctaDesc: 'Explore nuestro catálogo y solicite una cotización — respondemos en 24 horas.' },
  TR: { about: 'Neden Bizimle Çalışmalısınız', cta: 'Sipariş vermeye hazır mısınız?', ctaDesc: 'Kataloğumuza göz atın ve teklif isteyin — ekibimiz 24 saat içinde yanıt verir.' },
  FR: { about: 'Pourquoi Travailler Avec Nous', cta: 'Prêt à passer une commande ?', ctaDesc: "Parcourez notre catalogue et demandez un devis — réponse dans les 24 heures." },
};

const quoteLabel: Record<Lang, string> = {
  EN: 'Request a Quote', DE: 'Angebot anfordern', ES: 'Solicitar Cotización', TR: 'Teklif İste', FR: 'Demander un Devis',
};

interface Props { lang: Lang }

export default function HomeAbout({ lang }: Props) {
  const h = headings[lang] || headings.EN;
  const tabData = tabs[lang] || tabs.EN;
  const ll = lang.toLowerCase();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.heading}>{h.about}</h2>
        <div className={styles.cards}>
          {tabData.map((tab, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.icon}>{tab.icon}</div>
              <h3>{tab.title}</h3>
              <p className={styles.subtitle}>{tab.subtitle}</p>
              <p className={styles.desc}>{tab.desc}</p>
            </div>
          ))}
        </div>

        <div className={styles.cta}>
          <h3>{h.cta}</h3>
          <p>{h.ctaDesc}</p>
          <Link href={`/${ll}/request-a-quote`} className={styles.ctaBtn}>{quoteLabel[lang]}</Link>
        </div>
      </div>
    </section>
  );
}
