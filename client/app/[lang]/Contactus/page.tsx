'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitContactForm } from '@/lib/api';
import styles from './page.module.css';

const labels: Record<string, Record<Lang, string>> = {
  heading: { EN: 'Contact Us', DE: 'Kontaktiere uns', ES: 'Contáctanos', TR: 'Bize Ulaşın', FR: 'Nous Contacter' },
  name: { EN: 'Full Name', DE: 'Vollständiger Name', ES: 'Nombre Completo', TR: 'Ad Soyad', FR: 'Nom Complet' },
  email: { EN: 'Email Address', DE: 'E-Mail-Adresse', ES: 'Correo Electrónico', TR: 'E-posta Adresi', FR: 'Adresse Email' },
  company: { EN: 'Company', DE: 'Unternehmen', ES: 'Empresa', TR: 'Şirket', FR: 'Entreprise' },
  subject: { EN: 'Subject', DE: 'Betreff', ES: 'Asunto', TR: 'Konu', FR: 'Sujet' },
  message: { EN: 'Message', DE: 'Nachricht', ES: 'Mensaje', TR: 'Mesaj', FR: 'Message' },
  submit: { EN: 'Send Message', DE: 'Nachricht senden', ES: 'Enviar Mensaje', TR: 'Mesaj Gönder', FR: 'Envoyer le Message' },
  success: { EN: 'Thank you! We will get back to you shortly.', DE: 'Danke! Wir melden uns bald.', ES: '¡Gracias! Nos pondremos en contacto pronto.', TR: 'Teşekkürler! Yakında size geri döneceğiz.', FR: 'Merci! Nous vous répondrons bientôt.' },
  error: { EN: 'Something went wrong. Please try again.', DE: 'Ein Fehler ist aufgetreten.', ES: 'Algo salió mal.', TR: 'Bir hata oluştu.', FR: 'Une erreur est survenue.' },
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
      <div className={styles.container}>
        <h1 className={styles.heading}>{lbl('heading', lang)}</h1>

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
      </div>
    </div>
  );
}
