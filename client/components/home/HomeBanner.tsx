import Link from 'next/link';
import type { Lang } from '@/lib/types';
import styles from './HomeBanner.module.css';

const content: Record<Lang, { heading: string; items: Array<{ icon: string; title: string; desc: string }>; cta: string; ctaLink: string }> = {
  EN: {
    heading: 'Trusted by distributors and healthcare buyers worldwide',
    items: [
      { icon: '📦', title: 'Bulk & OEM Orders', desc: 'Flexible MOQ with volume pricing and full private label options.' },
      { icon: '✅', title: 'ISO 9001 & ISO 13485', desc: 'Every instrument manufactured under certified quality management systems.' },
      { icon: '🚢', title: 'Global Shipping', desc: 'Reliable international logistics with full order tracking.' },
      { icon: '📋', title: '24h Quote Response', desc: 'Dedicated B2B team — fast quotes on any catalogue item.' },
    ],
    cta: 'Request a Quote',
    ctaLink: 'request-a-quote',
  },
  DE: {
    heading: 'Von Distributoren und Einkäufern weltweit vertraut',
    items: [
      { icon: '📦', title: 'Bulk & OEM-Bestellungen', desc: 'Flexible Mindestbestellmengen mit Mengenpreisen und Private-Label-Optionen.' },
      { icon: '✅', title: 'ISO 9001 & ISO 13485', desc: 'Jedes Instrument unter zertifizierten Qualitätsmanagementsystemen gefertigt.' },
      { icon: '🚢', title: 'Globaler Versand', desc: 'Zuverlässige internationale Logistik mit vollständiger Auftragsverfolgung.' },
      { icon: '📋', title: '24h Angebots-Reaktion', desc: 'Dediziertes B2B-Team — schnelle Angebote für alle Katalogartikel.' },
    ],
    cta: 'Angebot anfordern',
    ctaLink: 'request-a-quote',
  },
  ES: {
    heading: 'De confianza para distribuidores y compradores de salud en todo el mundo',
    items: [
      { icon: '📦', title: 'Pedidos al por Mayor y OEM', desc: 'MOQ flexible con precios por volumen y opciones de marca privada completas.' },
      { icon: '✅', title: 'ISO 9001 e ISO 13485', desc: 'Cada instrumento fabricado bajo sistemas de gestión de calidad certificados.' },
      { icon: '🚢', title: 'Envío Global', desc: 'Logística internacional confiable con seguimiento completo de pedidos.' },
      { icon: '📋', title: 'Respuesta de Cotización en 24h', desc: 'Equipo B2B dedicado — cotizaciones rápidas en cualquier artículo del catálogo.' },
    ],
    cta: 'Solicitar Cotización',
    ctaLink: 'request-a-quote',
  },
  TR: {
    heading: 'Dünya genelinde distribütörler ve sağlık alıcıları tarafından güvenilen',
    items: [
      { icon: '📦', title: 'Toplu ve OEM Siparişler', desc: 'Toplu fiyatlandırma ve tam özel marka seçenekleriyle esnek MOQ.' },
      { icon: '✅', title: 'ISO 9001 ve ISO 13485', desc: 'Her alet sertifikalı kalite yönetim sistemleri altında üretilmektedir.' },
      { icon: '🚢', title: 'Global Kargo', desc: 'Tam sipariş takibi ile güvenilir uluslararası lojistik.' },
      { icon: '📋', title: '24 Saatte Teklif Yanıtı', desc: 'Özel B2B ekibi — herhangi bir katalog ürünü için hızlı teklifler.' },
    ],
    cta: 'Teklif İste',
    ctaLink: 'request-a-quote',
  },
  FR: {
    heading: 'Faisant confiance aux distributeurs et acheteurs de santé du monde entier',
    items: [
      { icon: '📦', title: 'Commandes en Gros et OEM', desc: 'MOQ flexible avec tarification en volume et options de marque privée complètes.' },
      { icon: '✅', title: 'ISO 9001 et ISO 13485', desc: 'Chaque instrument fabriqué sous des systèmes de management de la qualité certifiés.' },
      { icon: '🚢', title: 'Expédition Mondiale', desc: 'Logistique internationale fiable avec suivi complet des commandes.' },
      { icon: '📋', title: 'Réponse Devis en 24h', desc: "Équipe B2B dédiée — devis rapides sur n'importe quel article du catalogue." },
    ],
    cta: 'Demander un Devis',
    ctaLink: 'request-a-quote',
  },
};

interface Props { lang: Lang }

export default function HomeBanner({ lang }: Props) {
  const c = content[lang] || content.EN;
  const ll = lang.toLowerCase();

  return (
    <section className={styles.banner}>
      <div className={styles.inner}>
        <h2 className={styles.heading}>{c.heading}</h2>
        <div className={styles.items}>
          {c.items.map((item, i) => (
            <div key={i} className={styles.item}>
              <span className={styles.icon}>{item.icon}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <Link href={`/${ll}/${c.ctaLink}`} className={styles.cta}>{c.cta}</Link>
      </div>
    </section>
  );
}
