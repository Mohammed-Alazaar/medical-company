import styles from './HomeAbout.module.css';
import type { Lang } from '@/lib/types';

const tabs: Record<Lang, Array<{ title: string; subtitle: string; desc: string }>> = {
  EN: [
    { title: 'Innovative Excellence', subtitle: 'Pushing technology with superior design.', desc: 'We believe that the products and services we provide will enable our partners to be a global leader in laboratory and medical equipment, known for our innovation, quality, and customer-focused approach.' },
    { title: 'Global Leadership', subtitle: 'Innovation, quality, and customer-driven success.', desc: 'We aim to empower professionals in science and healthcare with advanced, reliable, and user-friendly equipment, driving progress and improving outcomes.' },
    { title: 'Integrity and Responsibility', subtitle: 'Empowering change through ethical commitment.', desc: 'Innovation: Continuously pushing the boundaries of technology to create cutting-edge solutions. Quality: Upholding the highest standards in product design, manufacturing, and performance.' },
  ],
  DE: [
    { title: 'Innovative Exzellenz', subtitle: 'Technologie mit überragendem Design vorantreiben.', desc: 'Wir glauben, dass unsere Produkte und Dienstleistungen unseren Partnern helfen, weltweit führend in Labor- und Medizintechnik zu werden.' },
    { title: 'Globale Führung', subtitle: 'Innovation, Qualität und kundengesteuerter Erfolg.', desc: 'Unser Ziel ist es, Fachkräfte in Wissenschaft und Gesundheitswesen mit fortschrittlichen, zuverlässigen und benutzerfreundlichen Geräten auszustatten.' },
    { title: 'Integrität und Verantwortung', subtitle: 'Veränderung durch ethisches Engagement fördern.', desc: 'Innovation: Die Grenzen der Technologie kontinuierlich erweitern. Qualität: Höchste Standards in Produktdesign, Fertigung und Leistung einhalten.' },
  ],
  ES: [
    { title: 'Excelencia Innovadora', subtitle: 'Impulsando la tecnología con diseño superior.', desc: 'Creemos que los productos y servicios que ofrecemos permitirán a nuestros socios ser líderes globales en equipos de laboratorio y médicos.' },
    { title: 'Liderazgo Global', subtitle: 'Innovación, calidad y éxito orientado al cliente.', desc: 'Nuestro objetivo es empoderar a los profesionales de la ciencia y la salud con equipos avanzados, confiables y fáciles de usar.' },
    { title: 'Integridad y Responsabilidad', subtitle: 'Empoderando el cambio mediante el compromiso ético.', desc: 'Innovación: Superar continuamente los límites de la tecnología. Calidad: Mantener los más altos estándares en el diseño y fabricación.' },
  ],
  TR: [
    { title: 'Yenilikçi Mükemmellik', subtitle: 'Üstün tasarımla teknolojiyi ileriye taşıyoruz.', desc: 'Ürün ve hizmetlerimizin, ortaklarımızın yenilik, kalite ve müşteri odaklı yaklaşımıyla tanınan laboratuvar ve tıbbi ekipmanlarda küresel lider olmalarını sağlayacağına inanıyoruz.' },
    { title: 'Küresel Liderlik', subtitle: 'Yenilik, kalite ve müşteri odaklı başarı.', desc: 'Bilim ve sağlık profesyonellerini gelişmiş, güvenilir ve kullanıcı dostu ekipmanlarla güçlendirmeyi hedefliyoruz.' },
    { title: 'Dürüstlük ve Sorumluluk', subtitle: 'Etik taahhütle değişimi güçlendirmek.', desc: 'Yenilik: Teknolojiyi sürekli geliştirmek. Kalite: Ürün tasarımı ve üretiminde en yüksek standartları korumak.' },
  ],
  FR: [
    { title: 'Excellence Innovante', subtitle: 'Pousser la technologie avec un design supérieur.', desc: "Nous croyons que les produits et services que nous fournissons permettront à nos partenaires de devenir un leader mondial dans les équipements de laboratoire et médicaux." },
    { title: 'Leadership Mondial', subtitle: 'Innovation, qualité et succès axé sur le client.', desc: "Nous visons à autonomiser les professionnels de la science et des soins de santé avec des équipements avancés, fiables et conviviaux." },
    { title: 'Intégrité et Responsabilité', subtitle: "Favoriser le changement grâce à un engagement éthique.", desc: "Innovation : Repousser continuellement les limites de la technologie. Qualité : Maintenir les normes les plus élevées en conception et fabrication de produits." },
  ],
};

const headings: Record<Lang, { about: string; vision: string; mission: string; values: string }> = {
  EN: { about: 'About Us', vision: 'Our Vision', mission: 'Our Mission', values: 'Our Values' },
  DE: { about: 'Über Uns', vision: 'Unsere Vision', mission: 'Unsere Mission', values: 'Unsere Werte' },
  ES: { about: 'Sobre Nosotros', vision: 'Nuestra Visión', mission: 'Nuestra Misión', values: 'Nuestros Valores' },
  TR: { about: 'Hakkımızda', vision: 'Vizyonumuz', mission: 'Misyonumuz', values: 'Değerlerimiz' },
  FR: { about: 'À Propos de Nous', vision: 'Notre Vision', mission: 'Notre Mission', values: 'Nos Valeurs' },
};

interface Props { lang: Lang }

export default function HomeAbout({ lang }: Props) {
  const h = headings[lang] || headings.EN;
  const tabData = tabs[lang] || tabs.EN;

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.heading}>{h.about}</h2>
        <div className={styles.cards}>
          {tabData.map((tab, i) => (
            <div key={i} className={styles.card}>
              <div className={styles.icon}>{['💡', '🌍', '🤝'][i]}</div>
              <h3>{tab.title}</h3>
              <p className={styles.subtitle}>{tab.subtitle}</p>
              <p className={styles.desc}>{tab.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
