import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import { BRAND } from '@/lib/site-config';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'About Us', DE: 'Über Uns', ES: 'Sobre Nosotros', TR: 'Hakkımızda', FR: 'À Propos de Nous' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'About Us'} | ${BRAND}` };
}

const content: Record<Lang, { intro: string; mission: string; vision: string; b2bDesc: string }> = {
  EN: {
    intro: `${BRAND} is a global B2B supplier of professional-grade surgical instruments. We supply hospitals, clinics, medical distributors and healthcare procurement teams worldwide with a comprehensive range of instruments meeting the most stringent international quality standards.`,
    mission: 'Our mission is to provide healthcare professionals and distributors with reliable, high-quality surgical instruments at competitive prices, with fast lead times and consistent order fulfillment.',
    vision: 'To be a trusted global B2B partner for surgical instruments, empowering healthcare providers with tools built to perform.',
    b2bDesc: 'We work exclusively with businesses — hospitals, medical device distributors, group purchasing organisations, and healthcare resellers. We offer OEM and private label solutions, bulk pricing, and dedicated account management.',
  },
  DE: {
    intro: `${BRAND} ist ein globaler B2B-Lieferant für professionelle Chirurgische Instrumente. Wir beliefern Krankenhäuser, Kliniken, Medizinproduktehändler und Beschaffungsteams weltweit.`,
    mission: 'Unsere Mission ist es, Medizinprofis und Distributoren zuverlässige, hochwertige Instrumente zu wettbewerbsfähigen Preisen mit schnellen Lieferzeiten zu liefern.',
    vision: 'Ein weltweit vertrauenswürdiger B2B-Partner für Chirurgische Instrumente zu sein.',
    b2bDesc: 'Wir arbeiten ausschließlich mit Unternehmen — Krankenhäusern, Medizinproduktehändlern, Einkaufsorganisationen und Wiederverkäufern. Wir bieten OEM- und Private-Label-Lösungen, Mengenpreise und dediziertes Account Management.',
  },
  ES: {
    intro: `${BRAND} es un proveedor global B2B de instrumentos quirúrgicos de grado profesional. Abastecemos a hospitales, clínicas, distribuidores médicos y equipos de adquisición sanitaria en todo el mundo.`,
    mission: 'Nuestra misión es proporcionar a los profesionales de la salud y distribuidores instrumentos quirúrgicos confiables y de alta calidad a precios competitivos.',
    vision: 'Ser un socio global B2B de confianza para instrumentos quirúrgicos.',
    b2bDesc: 'Trabajamos exclusivamente con empresas — hospitales, distribuidores de dispositivos médicos, organizaciones de compra y revendedores. Ofrecemos soluciones OEM y marca privada, precios por volumen y gestión de cuentas dedicada.',
  },
  TR: {
    intro: `${BRAND}, profesyonel kalitede cerrahi aletlerin küresel bir B2B tedarikçisidir. Hastanelere, kliniklere, tıbbi dağıtıcılara ve sağlık tedarik ekiplerine dünya genelinde hizmet veriyoruz.`,
    mission: 'Misyonumuz, sağlık profesyonellerine ve distribütörlere rekabetçi fiyatlarla güvenilir, yüksek kaliteli cerrahi aletler temin etmektir.',
    vision: 'Cerrahi aletlerde güvenilir bir küresel B2B ortağı olmak.',
    b2bDesc: 'Yalnızca işletmelerle çalışıyoruz — hastaneler, tıbbi cihaz distribütörleri, satın alma organizasyonları ve bayiler. OEM ve özel marka çözümleri, toplu fiyatlandırma ve özel hesap yönetimi sunuyoruz.',
  },
  FR: {
    intro: `${BRAND} est un fournisseur B2B mondial d'instruments chirurgicaux de qualité professionnelle. Nous approvisionnons hôpitaux, cliniques, distributeurs médicaux et équipes d'achat en santé dans le monde entier.`,
    mission: "Notre mission est de fournir aux professionnels de santé et aux distributeurs des instruments chirurgicaux fiables et de haute qualité à des prix compétitifs.",
    vision: "Être un partenaire B2B mondial de confiance pour les instruments chirurgicaux.",
    b2bDesc: "Nous travaillons exclusivement avec des entreprises — hôpitaux, distributeurs de dispositifs médicaux, organisations d'achat et revendeurs. Nous offrons des solutions OEM et marque privée, des tarifs en volume et une gestion de compte dédiée.",
  },
};

const labels: Record<Lang, {
  mission: string; vision: string; b2b: string; pillars: string; whyUs: string; certs: string; quote: string; quoteDesc: string;
}> = {
  EN: { mission: 'Our Mission', vision: 'Our Vision', b2b: 'Our B2B Model', pillars: 'Quality Standards', whyUs: 'Why Work With Us', certs: 'Certifications & Compliance', quote: 'Request a Quote', quoteDesc: 'Ready to discuss your requirements? Our team responds within 24 hours.' },
  DE: { mission: 'Unsere Mission', vision: 'Unsere Vision', b2b: 'Unser B2B-Modell', pillars: 'Qualitätsstandards', whyUs: 'Warum mit uns arbeiten', certs: 'Zertifizierungen & Compliance', quote: 'Angebot anfordern', quoteDesc: 'Bereit, Ihre Anforderungen zu besprechen? Unser Team antwortet innerhalb von 24 Stunden.' },
  ES: { mission: 'Nuestra Misión', vision: 'Nuestra Visión', b2b: 'Nuestro Modelo B2B', pillars: 'Estándares de Calidad', whyUs: 'Por Qué Trabajar Con Nosotros', certs: 'Certificaciones y Cumplimiento', quote: 'Solicitar Cotización', quoteDesc: 'Listo para discutir sus requisitos? Nuestro equipo responde en 24 horas.' },
  TR: { mission: 'Misyonumuz', vision: 'Vizyonumuz', b2b: 'B2B Modelimiz', pillars: 'Kalite Standartları', whyUs: 'Neden Bizimle Çalışmalısınız', certs: 'Sertifikalar & Uyumluluk', quote: 'Teklif İste', quoteDesc: 'Gereksinimlerinizi görüşmeye hazır mısınız? Ekibimiz 24 saat içinde yanıt verir.' },
  FR: { mission: 'Notre Mission', vision: 'Notre Vision', b2b: 'Notre Modèle B2B', pillars: 'Normes de Qualité', whyUs: 'Pourquoi Travailler Avec Nous', certs: 'Certifications & Conformité', quote: 'Demander un Devis', quoteDesc: 'Prêt à discuter de vos exigences ? Notre équipe répond dans les 24 heures.' },
};

const pillars: Record<Lang, Array<{ icon: string; title: string; desc: string }>> = {
  EN: [
    { icon: '🔬', title: 'Precision Manufacturing', desc: 'Every instrument is crafted using innovative and semi-automated manufacturing techniques to meet exact clinical tolerances.' },
    { icon: '✅', title: 'Rigorous Quality Control', desc: 'Each product passes multi-stage inspection against ISO 9001 and ISO 13485 quality management standards.' },
    { icon: '⚡', title: 'Strength & Durability', desc: 'Instruments engineered to withstand repeated sterilisation cycles and demanding surgical environments.' },
    { icon: '🏅', title: 'Certified & Compliant', desc: 'Full CE marking and ISO certification — meeting the requirements of medical device procurement worldwide.' },
  ],
  DE: [
    { icon: '🔬', title: 'Präzisionsfertigung', desc: 'Jedes Instrument wird mit innovativen Fertigungstechniken hergestellt, um exakte klinische Toleranzen zu erfüllen.' },
    { icon: '✅', title: 'Strenge Qualitätskontrolle', desc: 'Jedes Produkt besteht mehrstufige Inspektionen nach ISO 9001 und ISO 13485.' },
    { icon: '⚡', title: 'Stärke & Haltbarkeit', desc: 'Instrumente, die für wiederholte Sterilisationszyklen und anspruchsvolle chirurgische Umgebungen ausgelegt sind.' },
    { icon: '🏅', title: 'Zertifiziert & Konform', desc: 'Vollständige CE-Kennzeichnung und ISO-Zertifizierung.' },
  ],
  ES: [
    { icon: '🔬', title: 'Fabricación de Precisión', desc: 'Cada instrumento se fabrica con técnicas innovadoras para cumplir tolerancias clínicas exactas.' },
    { icon: '✅', title: 'Control de Calidad Riguroso', desc: 'Cada producto supera inspecciones de múltiples etapas según ISO 9001 e ISO 13485.' },
    { icon: '⚡', title: 'Resistencia y Durabilidad', desc: 'Instrumentos diseñados para soportar ciclos repetidos de esterilización.' },
    { icon: '🏅', title: 'Certificado y Conforme', desc: 'Marcado CE completo y certificación ISO para cumplir requisitos mundiales.' },
  ],
  TR: [
    { icon: '🔬', title: 'Hassas Üretim', desc: 'Her alet, kesin klinik toleransları karşılamak için yenilikçi üretim teknikleriyle üretilmektedir.' },
    { icon: '✅', title: 'Sıkı Kalite Kontrolü', desc: 'Her ürün, ISO 9001 ve ISO 13485 standartlarına göre çok aşamalı denetimden geçmektedir.' },
    { icon: '⚡', title: 'Güç ve Dayanıklılık', desc: 'Tekrarlı sterilizasyon döngülerine dayanacak şekilde tasarlanmış aletler.' },
    { icon: '🏅', title: 'Sertifikalı ve Uyumlu', desc: 'Tam CE işareti ve ISO sertifikası ile dünya genelinde medikal cihaz gerekliliklerini karşılıyor.' },
  ],
  FR: [
    { icon: '🔬', title: 'Fabrication de Précision', desc: "Chaque instrument est fabriqué avec des techniques innovantes pour répondre aux tolérances cliniques exactes." },
    { icon: '✅', title: 'Contrôle Qualité Rigoureux', desc: "Chaque produit passe des inspections multi-étapes selon ISO 9001 et ISO 13485." },
    { icon: '⚡', title: 'Résistance et Durabilité', desc: "Instruments conçus pour résister aux cycles de stérilisation répétés." },
    { icon: '🏅', title: 'Certifié et Conforme', desc: "Marquage CE complet et certification ISO pour répondre aux exigences mondiales." },
  ],
};

const whyUs: Record<Lang, Array<{ icon: string; title: string; desc: string }>> = {
  EN: [
    { icon: '📦', title: 'Bulk & Custom Orders', desc: 'Flexible MOQ and volume-based pricing. OEM and private label services available.' },
    { icon: '🚢', title: 'Reliable Global Shipping', desc: 'Efficient international logistics with consistent lead times and full order tracking.' },
    { icon: '📋', title: 'Dedicated Account Manager', desc: 'A single point of contact for quotations, samples, specifications, and after-sales support.' },
    { icon: '🔒', title: 'Compliant Supply Chain', desc: 'Fully auditable supply chain. Instruments meet CE, ISO 9001 and ISO 13485 requirements.' },
  ],
  DE: [
    { icon: '📦', title: 'Bulk- & Sonderbestellungen', desc: 'Flexible Mindestbestellmengen und volumenbasierte Preise. OEM und Private Label verfügbar.' },
    { icon: '🚢', title: 'Zuverlässiger globaler Versand', desc: 'Effiziente internationale Logistik mit konsistenten Lieferzeiten und vollständiger Auftragsverfolgung.' },
    { icon: '📋', title: 'Dedizierter Account Manager', desc: 'Ein einziger Ansprechpartner für Angebote, Muster, Spezifikationen und Kundendienst.' },
    { icon: '🔒', title: 'Konforme Lieferkette', desc: 'Vollständig auditierbare Lieferkette. Instrumente erfüllen CE, ISO 9001 und ISO 13485.' },
  ],
  ES: [
    { icon: '📦', title: 'Pedidos al por Mayor y Personalizados', desc: 'MOQ flexible y precios basados en volumen. Servicios OEM y marca privada disponibles.' },
    { icon: '🚢', title: 'Envío Global Confiable', desc: 'Logística internacional eficiente con plazos consistentes y seguimiento completo.' },
    { icon: '📋', title: 'Gerente de Cuenta Dedicado', desc: 'Un solo punto de contacto para cotizaciones, muestras, especificaciones y soporte posventa.' },
    { icon: '🔒', title: 'Cadena de Suministro Conforme', desc: 'Cadena de suministro totalmente auditable. Instrumentos que cumplen CE, ISO 9001 e ISO 13485.' },
  ],
  TR: [
    { icon: '📦', title: 'Toplu ve Özel Siparişler', desc: 'Esnek MOQ ve hacme dayalı fiyatlandırma. OEM ve özel marka hizmetleri mevcut.' },
    { icon: '🚢', title: 'Güvenilir Global Kargo', desc: 'Tutarlı teslim süreleri ve tam sipariş takibi ile verimli uluslararası lojistik.' },
    { icon: '📋', title: 'Özel Hesap Yöneticisi', desc: 'Teklifler, numuneler, özellikler ve satış sonrası destek için tek iletişim noktası.' },
    { icon: '🔒', title: 'Uyumlu Tedarik Zinciri', desc: 'Tamamen denetlenebilir tedarik zinciri. CE, ISO 9001 ve ISO 13485 gerekliliklerini karşılayan aletler.' },
  ],
  FR: [
    { icon: '📦', title: 'Commandes en Gros et Personnalisées', desc: "MOQ flexible et tarification basée sur le volume. Services OEM et marque privée disponibles." },
    { icon: '🚢', title: 'Expédition Mondiale Fiable', desc: "Logistique internationale efficace avec des délais cohérents et un suivi complet des commandes." },
    { icon: '📋', title: 'Responsable de Compte Dédié', desc: "Un seul point de contact pour les devis, échantillons, spécifications et support après-vente." },
    { icon: '🔒', title: 'Chaîne d\'Approvisionnement Conforme', desc: "Chaîne d'approvisionnement entièrement auditable. Instruments conformes CE, ISO 9001 et ISO 13485." },
  ],
};

export default function AboutPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const c = content[lang] || content.EN;
  const l = labels[lang] || labels.EN;
  const ps = pillars[lang] || pillars.EN;
  const ws = whyUs[lang] || whyUs.EN;
  const ll = lang.toLowerCase();

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>{headings[lang]}</h1>
          <p>{c.intro}</p>
        </div>
      </div>

      <div className={styles.container}>
        {/* Mission & Vision */}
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

        {/* B2B Model */}
        <section className={styles.philosophy}>
          <h2>{l.b2b}</h2>
          <p>{c.b2bDesc}</p>
        </section>

        {/* Quality Pillars */}
        <section className={styles.pillarsSection}>
          <h2>{l.pillars}</h2>
          <div className={styles.pillarsGrid}>
            {ps.map((p, i) => (
              <div key={i} className={styles.pillar}>
                <span className={styles.pillarIcon}>{p.icon}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Work With Us */}
        <section className={styles.whySection}>
          <h2>{l.whyUs}</h2>
          <div className={styles.whyGrid}>
            {ws.map((w, i) => (
              <div key={i} className={styles.whyCard}>
                <span className={styles.whyIcon}>{w.icon}</span>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section className={styles.certs}>
          <h2>{l.certs}</h2>
          <div className={styles.certBadges}>
            {['ISO 9001', 'ISO 13485', 'CE Mark'].map((cert) => (
              <div key={cert} className={styles.badge}>{cert}</div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className={styles.ctaSection}>
          <h2>{l.quote}</h2>
          <p>{l.quoteDesc}</p>
          <Link href={`/${ll}/request-a-quote`} className={styles.ctaBtn}>{l.quote}</Link>
        </section>
      </div>
    </div>
  );
}
