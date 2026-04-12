import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/types';
import type { Lang } from '@/lib/types';
import styles from './page.module.css';

interface Props { params: { lang: string } }

const headings: Record<Lang, string> = { EN: 'About Us', DE: 'Über Uns', ES: 'Sobre Nosotros', TR: 'Hakkımızda', FR: 'À Propos de Nous' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = params.lang.toUpperCase() as Lang;
  return { title: `${headings[lang] || 'About Us'} | Rhazes Healthcare` };
}

const content: Record<Lang, { intro: string; mission: string; vision: string; philosophy: string }> = {
  EN: {
    intro: 'Rhazes Healthcare is a leading manufacturer, trader and exporter of Surgical Instruments from the surgical instrument heartland of Asia — Sialkot, Pakistan. In a short time, Rhazes Healthcare has distinguished itself as a manufacturer of world-class quality surgical instruments, meeting customer expectations in price, quality, delivery and order fulfillment.',
    mission: 'We manufacture high quality instruments using innovative and semi-automated manufacturing techniques, ensuring our instruments satisfy the most stringent quality control measures. We offer competitive prices without compromising on quality.',
    vision: 'To be a world leading provider of Surgical Instruments.',
    philosophy: 'Named after Abū Bakr Muhammad Zakariyyā Rāzī (854–925 CE) — one of the most influential physicians in the history of medicine — the pioneering spirit, innovation and service to humanity that defined Rhazes is the guiding principle of Rhazes Healthcare.',
  },
  DE: {
    intro: 'Rhazes Healthcare ist ein führender Hersteller, Händler und Exporteur von Chirurgischen Instrumenten aus Sialkot, Pakistan. In kurzer Zeit hat sich Rhazes Healthcare als Hersteller von Chirurgischen Instrumenten in Weltklasse-Qualität etabliert.',
    mission: 'Wir fertigen hochwertige Instrumente mit innovativen und teilautomatisierten Fertigungstechniken und stellen sicher, dass unsere Instrumente die strengsten Qualitätskontrollmaßnahmen erfüllen.',
    vision: 'Weltführender Anbieter von Chirurgischen Instrumenten zu werden.',
    philosophy: 'Benannt nach Abū Bakr Muhammad Zakariyyā Rāzī (854–925 n. Chr.) — einem der einflussreichsten Ärzte in der Geschichte der Medizin — ist der Pioniergeist, die Innovation und der Dienst an der Menschheit, der Rhazes auszeichnete, das Leitprinzip von Rhazes Healthcare.',
  },
  ES: {
    intro: 'Rhazes Healthcare es un fabricante, comerciante y exportador líder de Instrumentos Quirúrgicos del corazón de la industria de instrumentos quirúrgicos de Asia — Sialkot, Pakistán.',
    mission: 'Fabricamos instrumentos de alta calidad utilizando técnicas de fabricación innovadoras y semiautomatizadas, asegurando que nuestros instrumentos satisfagan las medidas de control de calidad más estrictas.',
    vision: 'Ser el proveedor líder mundial de Instrumentos Quirúrgicos.',
    philosophy: 'Nombrado en honor a Abū Bakr Muhammad Zakariyyā Rāzī (854–925 d.C.) — uno de los médicos más influyentes en la historia de la medicina — el espíritu pionero, la innovación y el servicio a la humanidad guían a Rhazes Healthcare.',
  },
  TR: {
    intro: 'Rhazes Healthcare, Asya\'nın cerrahi alet merkezi Sialkot, Pakistan\'dan Cerrahi Aletlerin önde gelen üretici, tüccar ve ihracatçısıdır.',
    mission: 'Yenilikçi ve yarı otomatik üretim teknikleri kullanarak yüksek kaliteli aletler üretiyoruz, aletlerimizin en katı kalite kontrol önlemlerini karşılamasını sağlıyoruz.',
    vision: 'Cerrahi Aletlerde dünya lideri bir sağlayıcı olmak.',
    philosophy: 'Tıp tarihinin en etkili hekimlerinden biri olan Ebū Bekr Muhammed Zekeriyyā Rāzī\'den (854–925) ilham alınarak kurulan Rhazes Healthcare, onun öncü ruhunu, yeniliğini ve insanlığa hizmetini rehber edinmektedir.',
  },
  FR: {
    intro: 'Rhazes Healthcare est un fabricant, commerçant et exportateur leader d\'Instruments Chirurgicaux du cœur de l\'industrie des instruments chirurgicaux d\'Asie — Sialkot, Pakistan.',
    mission: 'Nous fabriquons des instruments de haute qualité en utilisant des techniques de fabrication innovantes et semi-automatisées, garantissant que nos instruments satisfont aux mesures de contrôle qualité les plus strictes.',
    vision: 'Devenir un fournisseur mondial leader d\'Instruments Chirurgicaux.',
    philosophy: 'Nommé d\'après Abū Bakr Muhammad Zakariyyā Rāzī (854–925 EC) — l\'un des médecins les plus influents de l\'histoire de la médecine — l\'esprit pionnier, l\'innovation et le service à l\'humanité guident Rhazes Healthcare.',
  },
};

const labels: Record<Lang, { mission: string; vision: string; philosophy: string; pillars: string; locations: string; whyUs: string }> = {
  EN: { mission: 'Our Mission', vision: 'Our Vision', philosophy: 'Our Philosophy', pillars: 'Quality Pillars', locations: 'Our Locations', whyUs: 'Why Choose Us' },
  DE: { mission: 'Unsere Mission', vision: 'Unsere Vision', philosophy: 'Unsere Philosophie', pillars: 'Qualitätssäulen', locations: 'Unsere Standorte', whyUs: 'Warum uns wählen' },
  ES: { mission: 'Nuestra Misión', vision: 'Nuestra Visión', philosophy: 'Nuestra Filosofía', pillars: 'Pilares de Calidad', locations: 'Nuestras Ubicaciones', whyUs: 'Por qué elegirnos' },
  TR: { mission: 'Misyonumuz', vision: 'Vizyonumuz', philosophy: 'Felsefemiz', pillars: 'Kalite Sütunları', locations: 'Konumlarımız', whyUs: 'Neden Biz' },
  FR: { mission: 'Notre Mission', vision: 'Notre Vision', philosophy: 'Notre Philosophie', pillars: 'Piliers de Qualité', locations: 'Nos Emplacements', whyUs: 'Pourquoi nous choisir' },
};

const pillars: Record<Lang, Array<{ title: string; desc: string }>> = {
  EN: [
    { title: 'Rigour Control', desc: 'Grow with discipline — balance intuition with rigour, innovate around the core.' },
    { title: 'Crafted By Masters', desc: 'Rhazes masters craft pride and elegance into every instrument.' },
    { title: 'Strength & Endurance', desc: 'Endurance is not just the ability to bend a hard thing but to turn it into glory.' },
    { title: 'Featherweight', desc: 'Thin as air, glory as thunder — lightweight without sacrificing performance.' },
  ],
  DE: [
    { title: 'Strengekontrolle', desc: 'Mit Disziplin wachsen — Intuition mit Strenge ausbalancieren, um den Kern herum innovieren.' },
    { title: 'Von Meistern gefertigt', desc: 'Rhazes-Meister weben Stolz und Eleganz in jedes Instrument.' },
    { title: 'Stärke & Ausdauer', desc: 'Ausdauer ist nicht nur die Fähigkeit, etwas Hartes zu biegen, sondern es in Ruhm zu verwandeln.' },
    { title: 'Federleicht', desc: 'Dünn wie Luft, glorreich wie Donner — leicht ohne Leistungseinbußen.' },
  ],
  ES: [
    { title: 'Control de Rigor', desc: 'Crecer con disciplina — equilibrar la intuición con el rigor, innovar en torno al núcleo.' },
    { title: 'Elaborado por Maestros', desc: 'Los maestros de Rhazes imbuyen orgullo y elegancia en cada instrumento.' },
    { title: 'Fuerza y Resistencia', desc: 'La resistencia no es solo la capacidad de doblar algo duro sino convertirlo en gloria.' },
    { title: 'Ligero como una Pluma', desc: 'Delgado como el aire, glorioso como el trueno — ligero sin sacrificar rendimiento.' },
  ],
  TR: [
    { title: 'Titizlik Kontrolü', desc: 'Disiplinle büyümek — sezgiyi titizlikle dengelemek, çekirdek etrafında yenilik yapmak.' },
    { title: 'Ustalar Tarafından Yapılmış', desc: 'Rhazes ustaları her alete gurur ve zarafet katar.' },
    { title: 'Güç ve Dayanıklılık', desc: 'Dayanıklılık sadece sert bir şeyi bükme yeteneği değil, onu zafere dönüştürmektir.' },
    { title: 'Hafif', desc: 'Hava kadar ince, gök gürültüsü kadar görkemli — performanstan ödün vermeden hafif.' },
  ],
  FR: [
    { title: 'Contrôle de Rigueur', desc: 'Grandir avec discipline — équilibrer l\'intuition avec la rigueur, innover autour du cœur.' },
    { title: 'Fabriqué par des Maîtres', desc: 'Les maîtres Rhazes insufflent fierté et élégance dans chaque instrument.' },
    { title: 'Force et Endurance', desc: 'L\'endurance n\'est pas seulement la capacité de plier quelque chose de dur mais de le transformer en gloire.' },
    { title: 'Légèreté', desc: 'Mince comme l\'air, glorieux comme le tonnerre — léger sans sacrifier les performances.' },
  ],
};

const whyUs: Record<Lang, Array<{ icon: string; title: string; desc: string }>> = {
  EN: [
    { icon: '💰', title: 'Best Prices', desc: 'Competitive pricing without compromising on quality.' },
    { icon: '🚢', title: 'Fast Shipping', desc: 'Reliable and timely order fulfillment.' },
    { icon: '🛡️', title: "Buyer's Protection", desc: 'Secure purchasing assurance for all customers.' },
    { icon: '🕐', title: '24/7 Support', desc: 'Continuous customer service availability.' },
  ],
  DE: [
    { icon: '💰', title: 'Beste Preise', desc: 'Wettbewerbsfähige Preise ohne Qualitätseinbußen.' },
    { icon: '🚢', title: 'Schneller Versand', desc: 'Zuverlässige und pünktliche Auftragserfüllung.' },
    { icon: '🛡️', title: 'Käuferschutz', desc: 'Sichere Kaufabsicherung für alle Kunden.' },
    { icon: '🕐', title: '24/7 Support', desc: 'Kontinuierliche Kundenbetreuung.' },
  ],
  ES: [
    { icon: '💰', title: 'Mejores Precios', desc: 'Precios competitivos sin comprometer la calidad.' },
    { icon: '🚢', title: 'Envío Rápido', desc: 'Cumplimiento de pedidos confiable y oportuno.' },
    { icon: '🛡️', title: 'Protección al Comprador', desc: 'Garantía de compra segura para todos los clientes.' },
    { icon: '🕐', title: 'Soporte 24/7', desc: 'Disponibilidad continua de servicio al cliente.' },
  ],
  TR: [
    { icon: '💰', title: 'En İyi Fiyatlar', desc: 'Kaliteden ödün vermeden rekabetçi fiyatlandırma.' },
    { icon: '🚢', title: 'Hızlı Kargo', desc: 'Güvenilir ve zamanında sipariş karşılama.' },
    { icon: '🛡️', title: 'Alıcı Koruması', desc: 'Tüm müşteriler için güvenli satın alma güvencesi.' },
    { icon: '🕐', title: '7/24 Destek', desc: 'Sürekli müşteri hizmetleri mevcuttur.' },
  ],
  FR: [
    { icon: '💰', title: 'Meilleurs Prix', desc: 'Prix compétitifs sans compromettre la qualité.' },
    { icon: '🚢', title: 'Livraison Rapide', desc: 'Exécution des commandes fiable et dans les délais.' },
    { icon: '🛡️', title: "Protection de l'Acheteur", desc: 'Assurance d\'achat sécurisé pour tous les clients.' },
    { icon: '🕐', title: 'Support 24/7', desc: 'Disponibilité continue du service client.' },
  ],
};

export default function AboutPage({ params }: Props) {
  const lang = params.lang.toUpperCase() as Lang;
  if (!SUPPORTED_LANGS.includes(lang)) notFound();

  const c = content[lang] || content.EN;
  const l = labels[lang] || labels.EN;
  const qs = pillars[lang] || pillars.EN;
  const ws = whyUs[lang] || whyUs.EN;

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

        {/* Philosophy */}
        <section className={styles.philosophy}>
          <h2>{l.philosophy}</h2>
          <p>{c.philosophy}</p>
        </section>

        {/* Quality Pillars */}
        <section className={styles.pillarsSection}>
          <h2>{l.pillars}</h2>
          <div className={styles.pillarsGrid}>
            {qs.map((p, i) => (
              <div key={i} className={styles.pillar}>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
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
          <h2>{lang === 'DE' ? 'Zertifikate & Qualifikationen' : lang === 'ES' ? 'Certificados y Calificaciones' : lang === 'TR' ? 'Sertifikalar & Nitelikler' : lang === 'FR' ? 'Certifications & Qualifications' : 'Certifications & Qualifications'}</h2>
          <div className={styles.certBadges}>
            {['ISO 9001', 'ISO 13485', 'CE Mark', 'SCCI'].map((cert) => (
              <div key={cert} className={styles.badge}>{cert}</div>
            ))}
          </div>
        </section>

        {/* Locations */}
        <section className={styles.locationsSection}>
          <h2>{l.locations}</h2>
          <div className={styles.locationsGrid}>
            <div className={styles.locationCard}>
              <div className={styles.locationFlag}>🇵🇰</div>
              <h3>Pakistan <span className={styles.locationLabel}>(HQ & Manufacturing)</span></h3>
              <p>Near Executive Passport Office<br />Hajipura, Daska Road<br />Sialkot 51310, Pakistan</p>
              <a href="tel:+923314441772" className={styles.locationContact}>+92 331 444 1772</a>
            </div>
            <div className={styles.locationCard}>
              <div className={styles.locationFlag}>🇦🇺</div>
              <h3>Australia <span className={styles.locationLabel}>(Representative Office)</span></h3>
              <p>Unit 1, 100 Rebecca Street<br />Doveton, Victoria 3177<br />Melbourne, Australia</p>
              <a href="tel:+61432654217" className={styles.locationContact}>+61 432 654 217</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
