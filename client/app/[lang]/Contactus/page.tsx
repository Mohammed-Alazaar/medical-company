'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitContactForm } from '@/lib/api';
import { CONTACT } from '@/lib/site-config';
import styles from './page.module.css';

const labels: Record<string, Record<Lang, string>> = {
  heading:    { EN: 'Contact Us', DE: 'Kontakt', ES: 'Contáctanos', TR: 'Bize Ulaşın', FR: 'Nous Contacter' },
  subheading: { EN: 'Speak with our B2B sales team', DE: 'Sprechen Sie mit unserem B2B-Vertriebsteam', ES: 'Hable con nuestro equipo de ventas B2B', TR: 'B2B satış ekibimizle konuşun', FR: 'Parlez à notre équipe commerciale B2B' },
  name:       { EN: 'Full Name', DE: 'Vollständiger Name', ES: 'Nombre Completo', TR: 'Ad Soyad', FR: 'Nom Complet' },
  email:      { EN: 'Business Email', DE: 'Geschäftliche E-Mail', ES: 'Correo Empresarial', TR: 'İş E-postası', FR: 'Email Professionnel' },
  company:    { EN: 'Company / Organisation', DE: 'Unternehmen / Organisation', ES: 'Empresa / Organización', TR: 'Şirket / Organizasyon', FR: 'Entreprise / Organisation' },
  subject:    { EN: 'Subject', DE: 'Betreff', ES: 'Asunto', TR: 'Konu', FR: 'Sujet' },
  message:    { EN: 'Message', DE: 'Nachricht', ES: 'Mensaje', TR: 'Mesaj', FR: 'Message' },
  submit:     { EN: 'Send Message', DE: 'Nachricht senden', ES: 'Enviar Mensaje', TR: 'Mesaj Gönder', FR: 'Envoyer le Message' },
  success:    { EN: 'Thank you! Our team will respond within 24 hours.', DE: 'Danke! Unser Team antwortet innerhalb von 24 Stunden.', ES: '¡Gracias! Nuestro equipo responderá en 24 horas.', TR: 'Teşekkürler! Ekibimiz 24 saat içinde yanıt verir.', FR: 'Merci ! Notre équipe répondra dans les 24 heures.' },
  error:      { EN: 'Something went wrong. Please try again.', DE: 'Ein Fehler ist aufgetreten.', ES: 'Algo salió mal.', TR: 'Bir hata oluştu.', FR: 'Une erreur est survenue.' },
  contactInfo:{ EN: 'Contact Information', DE: 'Kontaktinformationen', ES: 'Información de Contacto', TR: 'İletişim Bilgileri', FR: 'Informations de Contact' },
  sendForm:   { EN: 'Send Us a Message', DE: 'Senden Sie uns eine Nachricht', ES: 'Envíenos un Mensaje', TR: 'Bize Mesaj Gönderin', FR: 'Envoyez-nous un Message' },
  b2bNote:    { EN: 'We work with distributors, hospitals and procurement teams worldwide. Our team responds within 24 hours on all business enquiries.', DE: 'Wir arbeiten mit Distributoren, Krankenhäusern und Beschaffungsteams weltweit. Unser Team antwortet innerhalb von 24 Stunden.', ES: 'Trabajamos con distribuidores, hospitales y equipos de adquisición en todo el mundo. Respondemos en 24 horas.', TR: 'Dünya genelinde distribütörler, hastaneler ve tedarik ekipleriyle çalışıyoruz. 24 saat içinde yanıt veriyoruz.', FR: 'Nous travaillons avec des distributeurs, hôpitaux et équipes d\'achat dans le monde entier. Réponse sous 24 heures.' },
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
        {/* B2B note */}
        <div className={styles.note}>
          <span className={styles.noteIcon}>🤝</span>
          <p>{lbl('b2bNote', lang)}</p>
        </div>

        <div className={styles.twoCol}>
          {/* Contact info panel */}
          <aside className={styles.contactPanel}>
            <h2>{lbl('contactInfo', lang)}</h2>
            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>✉️</span>
              <div>
                {CONTACT.emailHref
                  ? <a href={`mailto:${CONTACT.emailHref}`} className={styles.contactLink}>{CONTACT.email}</a>
                  : <span className={styles.contactPlaceholder}>{CONTACT.email}</span>
                }
              </div>
            </div>
            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>📞</span>
              <div>
                {CONTACT.phoneTel
                  ? <a href={`tel:${CONTACT.phoneTel}`} className={styles.contactLink}>{CONTACT.phone}</a>
                  : <span className={styles.contactPlaceholder}>{CONTACT.phone}</span>
                }
              </div>
            </div>
            <div className={styles.contactItem}>
              <span className={styles.contactIcon}>📍</span>
              <div>
                <span className={styles.contactPlaceholder}>
                  {CONTACT.address}<br />
                  {CONTACT.city && <>{CONTACT.city}<br /></>}
                  {CONTACT.country}
                </span>
              </div>
            </div>
          </aside>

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
                    <input id="company" name="company" type="text" value={form.company} onChange={update} required disabled={status === 'loading'} />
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
    </div>
  );
}
