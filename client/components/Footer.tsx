'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Lang } from '@/lib/types';
import { subscribeNewsletter } from '@/lib/api';
import styles from './Footer.module.css';

const desc: Record<Lang, string> = {
  EN: 'DragLab is a manufacturer and global supplier of general laboratory equipment for research institutions, industrial laboratories, and healthcare facilities.',
  DE: 'DragLab ist ein Hersteller und globaler Anbieter von allgemeiner Laborausrüstung für Forschungseinrichtungen, industrielle Labore und Gesundheitseinrichtungen.',
  ES: 'DragLab es un fabricante y proveedor global de equipos de laboratorio general para instituciones de investigación, laboratorios industriales y centros de atención médica.',
  TR: 'DragLab, araştırma kurumları, endüstriyel laboratuvarlar ve sağlık tesisleri için genel laboratuvar ekipmanlarının üreticisi ve küresel tedarikçisidir.',
  FR: "DragLab est un fabricant et fournisseur mondial d'équipements de laboratoire général pour les institutions de recherche, les laboratoires industriels et les établissements de santé.",
};

const t: Record<string, Record<Lang, string>> = {
  newsletter: { EN: 'Join our newsletter to stay up to date on new releases', DE: 'Abonnieren Sie unseren Newsletter, um über neue Produkte informiert zu bleiben', ES: 'Únase a nuestro boletín para mantenerse al día', TR: 'Bültenimize katılın', FR: 'Rejoignez notre newsletter' },
  email: { EN: 'Enter your email', DE: 'Ihre E-Mail', ES: 'Ingrese su correo', TR: 'E-posta adresiniz', FR: 'Votre email' },
  submit: { EN: 'Submit', DE: 'Absenden', ES: 'Enviar', TR: 'Gönder', FR: 'Envoyer' },
  newsEvents: { EN: 'News & Events', DE: 'Neuigkeiten & Veranstaltungen', ES: 'Noticias y Eventos', TR: 'Haberler & Etkinlikler', FR: 'Actualités & Événements' },
  news: { EN: 'News', DE: 'Neuigkeiten', ES: 'Noticias', TR: 'Haberler', FR: 'Actualités' },
  articles: { EN: 'Articles', DE: 'Artikel', ES: 'Artículos', TR: 'Makaleler', FR: 'Articles' },
  aboutUs: { EN: 'About Us', DE: 'Über Uns', ES: 'Sobre Nosotros', TR: 'Hakkımızda', FR: 'À Propos' },
  qualityPolicy: { EN: 'Quality Policy', DE: 'Qualitätspolitik', ES: 'Política de Calidad', TR: 'Kalite Politikası', FR: 'Politique de Qualité' },
  certificates: { EN: 'Certificates', DE: 'Zertifikate', ES: 'Certificados', TR: 'Sertifikalar', FR: 'Certificats' },
  support: { EN: 'Support', DE: 'Support', ES: 'Soporte', TR: 'Destek', FR: 'Soutien' },
  technicalService: { EN: 'Technical Service', DE: 'Technischer Service', ES: 'Servicio Técnico', TR: 'Teknik Servis', FR: 'Service Technique' },
  contactUs: { EN: 'Contact Us', DE: 'Kontakt', ES: 'Contáctanos', TR: 'İletişim', FR: 'Contactez-nous' },
  downloadCenter: { EN: 'Download Center', DE: 'Download-Center', ES: 'Centro de Descargas', TR: 'İndirme Merkezi', FR: 'Centre de Téléchargement' },
  legal: { EN: 'Legal', DE: 'Rechtliches', ES: 'Legal', TR: 'Hukuki', FR: 'Légal' },
  privacyPolicy: { EN: 'Privacy Policy', DE: 'Datenschutzerklärung', ES: 'Política de Privacidad', TR: 'Gizlilik Politikası', FR: 'Politique de Confidentialité' },
  termsConditions: { EN: 'Terms & Conditions', DE: 'AGB', ES: 'Términos y Condiciones', TR: 'Şartlar ve Koşullar', FR: 'Conditions Générales' },
  imprint: { EN: 'Imprint', DE: 'Impressum', ES: 'Aviso Legal', TR: 'Künye', FR: 'Mentions Légales' },
  rights: { EN: 'All rights reserved.', DE: 'Alle Rechte vorbehalten.', ES: 'Todos los derechos reservados.', TR: 'Tüm hakları saklıdır.', FR: 'Tous droits réservés.' },
  successMsg: { EN: 'Subscribed successfully!', DE: 'Erfolgreich abonniert!', ES: '¡Suscrito con éxito!', TR: 'Başarıyla abone oldunuz!', FR: 'Abonnement réussi!' },
  errorMsg: { EN: 'Something went wrong. Please try again.', DE: 'Etwas ist schiefgelaufen.', ES: 'Algo salió mal.', TR: 'Bir hata oluştu.', FR: 'Une erreur est survenue.' },
};

interface Props { lang: Lang }

export default function Footer({ lang }: Props) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const ll = lang.toLowerCase();

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      await subscribeNewsletter(email, lang);
      setStatus('success');
      setEmail('');
    } catch {
      setStatus('error');
    }
  }

  return (
    <footer className={styles.footer}>
      {/* Newsletter Banner */}
      <div className={styles.newsletter}>
        <p>{t.newsletter[lang]}</p>
        <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.email[lang]}
            required
            disabled={status === 'loading'}
          />
          <button type="submit" disabled={status === 'loading'}>
            {status === 'loading' ? '...' : t.submit[lang]}
          </button>
        </form>
        {status === 'success' && <p className={styles.successMsg}>{t.successMsg[lang]}</p>}
        {status === 'error' && <p className={styles.errorMsg}>{t.errorMsg[lang]}</p>}
      </div>

      {/* Footer Body */}
      <div className={styles.body}>
        {/* Brand */}
        <div className={styles.brand}>
          <Link href={`/${ll}`}>
            <Image src="/assets/Imgs/logo/DragLab-Logo.png" alt="DragLab Logo" width={180} height={50} />
          </Link>
          <p>{desc[lang]}</p>
        </div>

        {/* Links */}
        <div className={styles.columns}>
          <div>
            <h4>{t.newsEvents[lang]}</h4>
            <ul>
              <li><Link href={`/${ll}/Articles`}>{t.news[lang]}</Link></li>
              <li><Link href={`/${ll}/Articles`}>{t.articles[lang]}</Link></li>
              <li><Link href={`/${ll}/case-studies`}>Case Studies</Link></li>
            </ul>
          </div>

          <div>
            <h4>{t.aboutUs[lang]}</h4>
            <ul>
              <li><Link href={`/${ll}/QualityPolicy`}>{t.qualityPolicy[lang]}</Link></li>
              <li><Link href={`/${ll}/Downloads`}>{t.certificates[lang]}</Link></li>
              <li><Link href={`/${ll}/aboutus`}>{t.aboutUs[lang]}</Link></li>
            </ul>
          </div>

          <div>
            <h4>{t.support[lang]}</h4>
            <ul>
              <li><Link href={`/${ll}/technical-service`}>{t.technicalService[lang]}</Link></li>
              <li><Link href={`/${ll}/Contactus`}>{t.contactUs[lang]}</Link></li>
              <li><Link href={`/${ll}/Downloads`}>{t.downloadCenter[lang]}</Link></li>
            </ul>
          </div>

          <div>
            <h4>{t.legal[lang]}</h4>
            <ul>
              <li><Link href={`/${ll}/PrivacyPolicy`}>{t.privacyPolicy[lang]}</Link></li>
              <li><Link href={`/${ll}/TermCondition`}>{t.termsConditions[lang]}</Link></li>
              <li><Link href={`/${ll}/imprint`}>{t.imprint[lang]}</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} DragLab. {t.rights[lang]}</p>
      </div>
    </footer>
  );
}
