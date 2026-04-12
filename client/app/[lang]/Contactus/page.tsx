'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitContactForm } from '@/lib/api';
import styles from './page.module.css';

const labels: Record<string, Record<Lang, string>> = {
  heading:   { EN: 'Contact Us', DE: 'Kontaktiere uns', ES: 'Contáctanos', TR: 'Bize Ulaşın', FR: 'Nous Contacter' },
  subheading:{ EN: 'Get in touch with our team', DE: 'Nehmen Sie Kontakt mit unserem Team auf', ES: 'Póngase en contacto con nuestro equipo', TR: 'Ekibimizle iletişime geçin', FR: 'Contactez notre équipe' },
  name:      { EN: 'Full Name', DE: 'Vollständiger Name', ES: 'Nombre Completo', TR: 'Ad Soyad', FR: 'Nom Complet' },
  email:     { EN: 'Email Address', DE: 'E-Mail-Adresse', ES: 'Correo Electrónico', TR: 'E-posta Adresi', FR: 'Adresse Email' },
  company:   { EN: 'Company', DE: 'Unternehmen', ES: 'Empresa', TR: 'Şirket', FR: 'Entreprise' },
  subject:   { EN: 'Subject', DE: 'Betreff', ES: 'Asunto', TR: 'Konu', FR: 'Sujet' },
  message:   { EN: 'Message', DE: 'Nachricht', ES: 'Mensaje', TR: 'Mesaj', FR: 'Message' },
  submit:    { EN: 'Send Message', DE: 'Nachricht senden', ES: 'Enviar Mensaje', TR: 'Mesaj Gönder', FR: 'Envoyer le Message' },
  success:   { EN: 'Thank you! We will get back to you shortly.', DE: 'Danke! Wir melden uns bald.', ES: '¡Gracias! Nos pondremos en contacto pronto.', TR: 'Teşekkürler! Yakında size geri döneceğiz.', FR: 'Merci! Nous vous répondrons bientôt.' },
  error:     { EN: 'Something went wrong. Please try again.', DE: 'Ein Fehler ist aufgetreten.', ES: 'Algo salió mal.', TR: 'Bir hata oluştu.', FR: 'Une erreur est survenue.' },
  offices:   { EN: 'Our Offices', DE: 'Unsere Büros', ES: 'Nuestras Oficinas', TR: 'Ofislerimiz', FR: 'Nos Bureaux' },
  sendForm:  { EN: 'Send Us a Message', DE: 'Senden Sie uns eine Nachricht', ES: 'Envíenos un Mensaje', TR: 'Bize Mesaj Gönderin', FR: 'Envoyez-nous un Message' },
  note:      { EN: 'Our product range is much more than what this website shows. If you do not see what you want, please get in touch — we will be more than pleased to share further product details.', DE: 'Unser Produktsortiment ist viel größer als diese Website zeigt. Nehmen Sie Kontakt auf — wir teilen gerne weitere Produktdetails.', ES: 'Nuestra gama de productos es mucho más amplia de lo que muestra este sitio web. Contáctenos — estaremos encantados de compartir más detalles.', TR: 'Ürün yelpazemiz bu web sitesinin gösterdiğinden çok daha geniştir. Bize ulaşın — daha fazla ürün detayı paylaşmaktan memnuniyet duyarız.', FR: 'Notre gamme de produits est bien plus vaste que ce que ce site montre. Contactez-nous — nous serons ravis de partager plus de détails.' },
};

function lbl(key: string, lang: Lang) { return labels[key]?.[lang] || labels[key]?.EN || key; }

export default function ContactPage() {
  const params = useParams();
  const lang = (params.lang as string || 'EN').toUpperCase() as Lang;
  const [form, setForm] = useState({ name: '', email: '', company: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      await submitContactForm({ ...form, lang });
      setStatus('success');
      setForm({ name: '', email: '', company: '', subject: '', message: '' });
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className={styles.page}>
      {/* Hero */}
      <div className={styles.hero}>
        <h1>{lbl('heading', lang)}</h1>
        <p>{lbl('subheading', lang)}</p>
      </div>

      <div className={styles.container}>
        {/* Product Range Note */}
        <div className={styles.note}>
          <span className={styles.noteIcon}>💬</span>
          <p>{lbl('note', lang)}</p>
        </div>

        {/* Offices */}
        <section className={styles.officesSection}>
          <h2>{lbl('offices', lang)}</h2>
          <div className={styles.officesGrid}>
            <div className={styles.officeCard}>
              <div className={styles.officeFlag}>🇵🇰</div>
              <h3>Pakistan <span className={styles.officeType}>(HQ & Manufacturing)</span></h3>
              <p className={styles.officeAddr}>Near Executive Passport Office, Hajipura, Daska Road, Sialkot 51310, Pakistan</p>
              <a href="tel:+923314441772" className={styles.officePhone}>+92 331 444 1772</a>
              <a href="mailto:info@rhazeshealth.com" className={styles.officeEmail}>info@rhazeshealth.com</a>
            </div>
            <div className={styles.officeCard}>
              <div className={styles.officeFlag}>🇦🇺</div>
              <h3>Australia <span className={styles.officeType}>(Representative Office)</span></h3>
              <p className={styles.officeAddr}>Unit 1, 100 Rebecca Street, Doveton, Victoria 3177, Melbourne, Australia</p>
              <a href="tel:+61432654217" className={styles.officePhone}>+61 432 654 217</a>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className={styles.formSection}>
          <h2>{lbl('sendForm', lang)}</h2>
          {status === 'success' ? (
            <div className={styles.success}>{lbl('success', lang)}</div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="name">{lbl('name', lang)}</label>
                  <input id="name" name="name" type="text" value={form.name} onChange={update} required disabled={status === 'loading'} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="email">{lbl('email', lang)}</label>
                  <input id="email" name="email" type="email" value={form.email} onChange={update} required disabled={status === 'loading'} />
                </div>
              </div>
              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="company">{lbl('company', lang)}</label>
                  <input id="company" name="company" type="text" value={form.company} onChange={update} disabled={status === 'loading'} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="subject">{lbl('subject', lang)}</label>
                  <input id="subject" name="subject" type="text" value={form.subject} onChange={update} required disabled={status === 'loading'} />
                </div>
              </div>
              <div className={styles.field}>
                <label htmlFor="message">{lbl('message', lang)}</label>
                <textarea id="message" name="message" rows={6} value={form.message} onChange={update} required disabled={status === 'loading'} />
              </div>
              {status === 'error' && <p className={styles.errorMsg}>{lbl('error', lang)}</p>}
              <button type="submit" className={styles.btn} disabled={status === 'loading'}>
                {status === 'loading' ? '...' : lbl('submit', lang)}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
