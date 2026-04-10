'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitDistributorApplication } from '@/lib/api';
import styles from '../forms.module.css';

const L: Record<string, Record<Lang, string>> = {
  heading: { EN: 'Become a Distributor', DE: 'Distributor werden', ES: 'Ser distribuidor', TR: 'Distribütör Ol', FR: 'Devenir distributeur' },
  company: { EN: 'Company Name', DE: 'Firmenname', ES: 'Nombre de Empresa', TR: 'Şirket Adı', FR: "Nom de l'Entreprise" },
  contact: { EN: 'Contact Name', DE: 'Kontaktperson', ES: 'Nombre de Contacto', TR: 'İletişim Kişisi', FR: 'Nom du Contact' },
  email: { EN: 'Email', DE: 'E-Mail', ES: 'Correo', TR: 'E-posta', FR: 'Email' },
  phone: { EN: 'Phone', DE: 'Telefon', ES: 'Teléfono', TR: 'Telefon', FR: 'Téléphone' },
  country: { EN: 'Country', DE: 'Land', ES: 'País', TR: 'Ülke', FR: 'Pays' },
  website: { EN: 'Website', DE: 'Webseite', ES: 'Sitio Web', TR: 'Web Sitesi', FR: 'Site Web' },
  message: { EN: 'Why do you want to become a distributor?', DE: 'Warum möchten Sie Distributor werden?', ES: '¿Por qué quiere ser distribuidor?', TR: 'Neden distribütör olmak istiyorsunuz?', FR: 'Pourquoi voulez-vous devenir distributeur?' },
  submit: { EN: 'Submit Application', DE: 'Bewerbung einreichen', ES: 'Enviar Solicitud', TR: 'Başvuru Gönder', FR: 'Soumettre la Candidature' },
  success: { EN: 'Thank you for your application! We will be in touch.', DE: 'Danke für Ihre Bewerbung!', ES: '¡Gracias por su solicitud!', TR: 'Başvurunuz için teşekkürler!', FR: 'Merci pour votre candidature!' },
  error: { EN: 'Something went wrong.', DE: 'Fehler.', ES: 'Error.', TR: 'Hata.', FR: 'Erreur.' },
};
function t(key: string, lang: Lang) { return L[key]?.[lang] || L[key]?.EN || key; }

export default function DistributorPage() {
  const params = useParams();
  const lang = (params.lang as string || 'EN').toUpperCase() as Lang;
  const [form, setForm] = useState({ companyName: '', contactName: '', email: '', phone: '', country: '', website: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const fd = new FormData();
      Object.entries({ ...form, lang }).forEach(([k, v]) => fd.append(k, v));
      await submitDistributorApplication(fd);
      setStatus('success');
    } catch { setStatus('error'); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>{t('heading', lang)}</h1>
        {status === 'success' ? (
          <div className={styles.success}>{t('success', lang)}</div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('company', lang)}</label><input name="companyName" type="text" value={form.companyName} onChange={update} required /></div>
              <div className={styles.field}><label>{t('contact', lang)}</label><input name="contactName" type="text" value={form.contactName} onChange={update} required /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('email', lang)}</label><input name="email" type="email" value={form.email} onChange={update} required /></div>
              <div className={styles.field}><label>{t('phone', lang)}</label><input name="phone" type="tel" value={form.phone} onChange={update} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('country', lang)}</label><input name="country" type="text" value={form.country} onChange={update} /></div>
              <div className={styles.field}><label>{t('website', lang)}</label><input name="website" type="url" value={form.website} onChange={update} /></div>
            </div>
            <div className={styles.field}><label>{t('message', lang)}</label><textarea name="message" rows={5} value={form.message} onChange={update} /></div>
            {status === 'error' && <p className={styles.errorMsg}>{t('error', lang)}</p>}
            <button type="submit" className={styles.btn} disabled={status === 'loading'}>{status === 'loading' ? '...' : t('submit', lang)}</button>
          </form>
        )}
      </div>
    </div>
  );
}
