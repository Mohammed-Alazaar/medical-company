'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import type { Lang, NavProduct } from '@/lib/types';
import styles from './Navbar.module.css';

const LANG_LABELS: Record<Lang, string> = {
  EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français',
};

const t = {
  company: { EN: 'Company', ES: 'Empresa', DE: 'Unternehmen', TR: 'Şirket', FR: 'Société' },
  aboutUs: { EN: 'About Us', ES: 'Sobre Nosotros', DE: 'Über Uns', TR: 'Hakkımızda', FR: 'À Propos' },
  qualityPolicy: { EN: 'Quality Policy', ES: 'Política de Calidad', DE: 'Qualitätspolitik', TR: 'Kalite Politikası', FR: 'Politique de Qualité' },
  sustainability: { EN: 'Sustainability', ES: 'Sostenibilidad', DE: 'Nachhaltigkeit', TR: 'Sürdürülebilirlik', FR: 'Durabilité' },
  qualifications: { EN: 'Qualifications', ES: 'Calificaciones', DE: 'Qualifikationen', TR: 'Nitelikler', FR: 'Qualifications' },
  privacyPolicy: { EN: 'Privacy Policy', ES: 'Política de Privacidad', DE: 'Datenschutzerklärung', TR: 'Gizlilik Politikası', FR: 'Politique de Confidentialité' },
  testimonials: { EN: 'Testimonials', ES: 'Testimonios', DE: 'Referenzen', TR: 'Referanslar', FR: 'Témoignages' },
  products: { EN: 'Products', ES: 'Productos', DE: 'Produkte', TR: 'Ürünler', FR: 'Produits' },
  services: { EN: 'Services', ES: 'Servicios', DE: 'Dienstleistungen', TR: 'Hizmetler', FR: 'Services' },
  support: { EN: 'Support', ES: 'Soporte', DE: 'Support', TR: 'Destek', FR: 'Soutien' },
  downloads: { EN: 'Downloads', ES: 'Descargas', DE: 'Downloads', TR: 'İndirmeler', FR: 'Téléchargements' },
  industries: { EN: 'Industries & Applications', ES: 'Industria & Aplicaciones', DE: 'Branche & Anwendungen', TR: 'Sektörler & Uygulamalar', FR: 'Industries & Applications' },
  technicalService: { EN: 'Technical Services', ES: 'Servicio Técnico', DE: 'Technischer Service', TR: 'Teknik Servis', FR: 'Services Techniques' },
  warranty: { EN: 'Warranty Registration', ES: 'Registro de Garantía', DE: 'Garantieregistrierung', TR: 'Garanti Kaydı', FR: 'Enregistrement de Garantie' },
  termsConditions: { EN: 'Terms & Conditions', ES: 'Términos y Condiciones', DE: 'AGB', TR: 'Şartlar ve Koşullar', FR: 'Conditions Générales' },
  knowledgeBase: { EN: 'Knowledge Base', ES: 'Base de Conocimiento', DE: 'Wissensdatenbank', TR: 'Bilgi Tabanı', FR: 'Base de Connaissances' },
  articles: { EN: 'Articles', ES: 'Artículos', DE: 'Artikel', TR: 'Makaleler', FR: 'Articles' },
  contact: { EN: 'Contact', ES: 'Contacto', DE: 'Kontakt', TR: 'İletişim', FR: 'Contact' },
  contactUs: { EN: 'Contact Us', ES: 'Contáctanos', DE: 'Kontaktiere uns', TR: 'Bize Ulaşın', FR: 'Nous Contacter' },
  requestQuote: { EN: 'Request a Quote', ES: 'Solicitar Cotización', DE: 'Angebot anfragen', TR: 'Teklif Al', FR: 'Demander un Devis' },
  becomeDistributor: { EN: 'Become a Distributor', ES: 'Ser distribuidor', DE: 'Distributor werden', TR: 'Distribütör Ol', FR: 'Devenir distributeur' },
  models: { EN: 'Models', ES: 'Modelos', DE: 'Modelle', TR: 'Modeller', FR: 'Modèles' },
};

function tr(key: keyof typeof t, lang: Lang): string {
  return t[key][lang] || t[key]['EN'];
}

interface Props {
  lang: Lang;
  navProducts: NavProduct[];
}

export default function Navbar({ lang, navProducts }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<NavProduct | null>(navProducts[0] || null);
  const pathname = usePathname();
  const router = useRouter();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setLangOpen(false);
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function switchLang(newLang: string) {
    // Replace /:lang/ at the start of pathname with the new lang
    const newPath = pathname.replace(/^\/[a-z]{2}/i, `/${newLang.toLowerCase()}`);
    router.push(newPath);
    setLangOpen(false);
  }

  const activeModels = activeProduct
    ? (activeProduct.Models || []).filter(
        (m) => m?.Language?.[lang]?.[0]?.publish === true || m?.Language?.EN?.[0]?.publish === true
      )
    : [];

  return (
    <header className={styles.header} ref={navRef}>
      <nav className={styles.nav} aria-label="Main navigation">
        {/* Logo */}
        <Link href={`/${lang.toLowerCase()}`} className={styles.logo}>
          <Image
            src="/assets/Imgs/logo/DragLab-Logo.png"
            alt="DragLab Logo"
            width={180}
            height={50}
            priority
          />
        </Link>

        {/* Desktop Menu */}
        <ul className={styles.menu}>
          {/* Company */}
          <li
            className={styles.dropdownItem}
            onMouseEnter={() => setActiveDropdown('company')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={styles.dropdownTrigger} aria-expanded={activeDropdown === 'company'}>
              {tr('company', lang)}
              <span className={styles.chevron} aria-hidden>▾</span>
            </button>
            {activeDropdown === 'company' && (
              <ul className={styles.dropdown}>
                <li><Link href={`/${lang.toLowerCase()}/aboutus`}>• {tr('aboutUs', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/QualityPolicy`}>• {tr('qualityPolicy', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/SustainabilityPolicy`}>• {tr('sustainability', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/Qualifications`}>• {tr('qualifications', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/PrivacyPolicy`}>• {tr('privacyPolicy', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/testimonials`}>• {tr('testimonials', lang)}</Link></li>
              </ul>
            )}
          </li>

          {/* Products mega menu */}
          <li
            className={styles.dropdownItem}
            onMouseEnter={() => setActiveDropdown('products')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={styles.dropdownTrigger} aria-expanded={activeDropdown === 'products'}>
              {tr('products', lang)}
              <span className={styles.chevron} aria-hidden>▾</span>
            </button>
            {activeDropdown === 'products' && (
              <div className={styles.megaMenu}>
                {/* Product list */}
                <div className={styles.megaProducts}>
                  <p className={styles.megaTitle}>{tr('products', lang)}</p>
                  {navProducts.map((product) => {
                    const block = product.Language?.[lang]?.[0] || product.Language?.EN?.[0];
                    return (
                      <Link
                        key={product._id}
                        href={`/${lang.toLowerCase()}/products/${product.slug}`}
                        className={`${styles.megaProductItem} ${activeProduct?._id === product._id ? styles.active : ''}`}
                        onMouseEnter={() => setActiveProduct(product)}
                      >
                        {product.ProductSketch && (
                          <Image
                            src={product.ProductSketch}
                            alt={product.displayName}
                            width={80}
                            height={60}
                            className={styles.productThumb}
                          />
                        )}
                        <span>
                          <strong>{product.displayName}</strong>
                          <small>{product.displayDesc}</small>
                        </span>
                        <span className={styles.arrow}>›</span>
                      </Link>
                    );
                  })}
                </div>

                {/* Models panel */}
                <div className={styles.megaModels}>
                  <p className={styles.megaTitle}>{tr('models', lang)}:</p>
                  <ul>
                    {activeModels.map((model) => {
                      const mBlock = model.Language?.[lang]?.[0] || model.Language?.EN?.[0];
                      return (
                        <li key={model.slug}>
                          <Link href={`/${lang.toLowerCase()}/products/${activeProduct?.slug}/${model.slug}`}>
                            {activeProduct?.displayName} – {mBlock?.ModelName || 'Model'}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Preview image */}
                <div className={styles.megaPreview}>
                  {activeProduct?.ProductSketch && (
                    <Image
                      src={activeProduct.ProductSketch}
                      alt={activeProduct.displayName}
                      width={200}
                      height={180}
                    />
                  )}
                </div>
              </div>
            )}
          </li>

          {/* Services */}
          <li
            className={styles.dropdownItem}
            onMouseEnter={() => setActiveDropdown('services')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={styles.dropdownTrigger} aria-expanded={activeDropdown === 'services'}>
              {tr('services', lang)}
              <span className={styles.chevron} aria-hidden>▾</span>
            </button>
            {activeDropdown === 'services' && (
              <ul className={styles.dropdown}>
                <li><Link href={`/${lang.toLowerCase()}/support`}>• {tr('support', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/Downloads`}>• {tr('downloads', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/Industry`}>• {tr('industries', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/technical-service`}>• {tr('technicalService', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/WarrantyRegistration`}>• {tr('warranty', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/TermCondition`}>• {tr('termsConditions', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/knowledge-base`}>• {tr('knowledgeBase', lang)}</Link></li>
              </ul>
            )}
          </li>

          {/* Articles */}
          <li className={styles.menuItem}>
            <Link href={`/${lang.toLowerCase()}/Articles`}>{tr('articles', lang)}</Link>
          </li>

          {/* Contact */}
          <li
            className={styles.dropdownItem}
            onMouseEnter={() => setActiveDropdown('contact')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button className={styles.dropdownTrigger} aria-expanded={activeDropdown === 'contact'}>
              {tr('contact', lang)}
              <span className={styles.chevron} aria-hidden>▾</span>
            </button>
            {activeDropdown === 'contact' && (
              <ul className={styles.dropdown}>
                <li><Link href={`/${lang.toLowerCase()}/Contactus`}>• {tr('contactUs', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/request-a-quote`}>• {tr('requestQuote', lang)}</Link></li>
                <li><Link href={`/${lang.toLowerCase()}/become-a-distributor`}>• {tr('becomeDistributor', lang)}</Link></li>
              </ul>
            )}
          </li>
        </ul>

        {/* Language switcher */}
        <div className={styles.langSwitcher}>
          <button
            className={styles.langToggle}
            onClick={() => setLangOpen(!langOpen)}
            aria-expanded={langOpen}
            aria-label="Switch language"
          >
            {LANG_LABELS[lang]}
            <span className={styles.chevron} aria-hidden>▾</span>
          </button>
          {langOpen && (
            <ul className={styles.langOptions}>
              {(Object.entries(LANG_LABELS) as [Lang, string][]).map(([code, label]) => (
                <li key={code}>
                  <button onClick={() => switchLang(code)} className={lang === code ? styles.activeLang : ''}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className={styles.hamburger}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Toggle mobile menu"
        >
          <span />
          <span />
          <span />
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className={styles.mobileMenu}>
          <ul>
            <li>
              <details>
                <summary>{tr('company', lang)}</summary>
                <ul>
                  <li><Link href={`/${lang.toLowerCase()}/aboutus`}>{tr('aboutUs', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/QualityPolicy`}>{tr('qualityPolicy', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/SustainabilityPolicy`}>{tr('sustainability', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/Qualifications`}>{tr('qualifications', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/PrivacyPolicy`}>{tr('privacyPolicy', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/testimonials`}>{tr('testimonials', lang)}</Link></li>
                </ul>
              </details>
            </li>
            <li>
              <details>
                <summary>{tr('products', lang)}</summary>
                <ul>
                  {navProducts.map((p) => (
                    <li key={p._id}>
                      <Link href={`/${lang.toLowerCase()}/products/${p.slug}`}>{p.displayName}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            <li>
              <details>
                <summary>{tr('services', lang)}</summary>
                <ul>
                  <li><Link href={`/${lang.toLowerCase()}/support`}>{tr('support', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/Downloads`}>{tr('downloads', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/Industry`}>{tr('industries', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/technical-service`}>{tr('technicalService', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/WarrantyRegistration`}>{tr('warranty', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/knowledge-base`}>{tr('knowledgeBase', lang)}</Link></li>
                </ul>
              </details>
            </li>
            <li><Link href={`/${lang.toLowerCase()}/Articles`}>{tr('articles', lang)}</Link></li>
            <li>
              <details>
                <summary>{tr('contact', lang)}</summary>
                <ul>
                  <li><Link href={`/${lang.toLowerCase()}/Contactus`}>{tr('contactUs', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/request-a-quote`}>{tr('requestQuote', lang)}</Link></li>
                  <li><Link href={`/${lang.toLowerCase()}/become-a-distributor`}>{tr('becomeDistributor', lang)}</Link></li>
                </ul>
              </details>
            </li>
          </ul>

          {/* Mobile language switcher */}
          <div className={styles.mobileLang}>
            {(Object.entries(LANG_LABELS) as [Lang, string][]).map(([code, label]) => (
              <button
                key={code}
                onClick={() => switchLang(code)}
                className={lang === code ? styles.activeLang : ''}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
