'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitTechnicalService } from '@/lib/api';
import styles from '../forms.module.css';

const L: Record<string, Record<Lang, string>> = {
  heading: { EN: 'Technical Service', DE: 'Technischer Service', ES: 'Servicio Técnico', TR: 'Teknik Servis', FR: 'Service Technique' },
  firstName: { EN: 'First Name', DE: 'Vorname', ES: 'Nombre', TR: 'Ad', FR: 'Prénom' },
  lastName: { EN: 'Last Name', DE: 'Nachname', ES: 'Apellido', TR: 'Soyad', FR: 'Nom' },
  email: { EN: 'Email', DE: 'E-Mail', ES: 'Correo', TR: 'E-posta', FR: 'Email' },
  telephone: { EN: 'Phone', DE: 'Telefon', ES: 'Teléfono', TR: 'Telefon', FR: 'Téléphone' },
  company: { EN: 'Company', DE: 'Unternehmen', ES: 'Empresa', TR: 'Şirket', FR: 'Entreprise' },
  country: { EN: 'Country', DE: 'Land', ES: 'País', TR: 'Ülke', FR: 'Pays' },
  serialNo: { EN: 'Serial Number', DE: 'Seriennummer', ES: 'Número de Serie', TR: 'Seri No', FR: 'Numéro de Série' },
  note: { EN: 'Problem Description', DE: 'Problembeschreibung', ES: 'Descripción del Problema', TR: 'Sorun Açıklaması', FR: 'Description du Problème' },
  submit: { EN: 'Submit Request', DE: 'Anfrage senden', ES: 'Enviar Solicitud', TR: 'İstek Gönder', FR: 'Envoyer la Demande' },
  success: { EN: 'Your technical service request has been submitted.', DE: 'Ihre Anfrage wurde übermittelt.', ES: 'Su solicitud ha sido enviada.', TR: 'Talebiniz iletildi.', FR: 'Votre demande a été soumise.' },
  error: { EN: 'Something went wrong.', DE: 'Fehler.', ES: 'Error.', TR: 'Hata.', FR: 'Erreur.' },
};
function t(key: string, lang: Lang) { return L[key]?.[lang] || L[key]?.EN || key; }

export default function TechnicalServicePage() {
  const params = useParams();
  const lang = (params.lang as string || 'EN').toUpperCase() as Lang;
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', telephone: '', company: '', country: '', serialNo: '', note: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      await submitTechnicalService({ ...form, lang });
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
              <div className={styles.field}><label>{t('firstName', lang)}</label><input name="firstName" type="text" value={form.firstName} onChange={update} required /></div>
              <div className={styles.field}><label>{t('lastName', lang)}</label><input name="lastName" type="text" value={form.lastName} onChange={update} required /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('email', lang)}</label><input name="email" type="email" value={form.email} onChange={update} required /></div>
              <div className={styles.field}><label>{t('telephone', lang)}</label><input name="telephone" type="tel" value={form.telephone} onChange={update} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('company', lang)}</label><input name="company" type="text" value={form.company} onChange={update} /></div>
              <div className={styles.field}><label>{t('country', lang)}</label><input name="country" type="text" value={form.country} onChange={update} /></div>
            </div>
            <div className={styles.field}><label>{t('serialNo', lang)}</label><input name="serialNo" type="text" value={form.serialNo} onChange={update} /></div>
            <div className={styles.field}><label>{t('note', lang)}</label><textarea name="note" rows={5} value={form.note} onChange={update} required /></div>
            {status === 'error' && <p className={styles.errorMsg}>{t('error', lang)}</p>}
            <button type="submit" className={styles.btn} disabled={status === 'loading'}>{status === 'loading' ? '...' : t('submit', lang)}</button>
          </form>
        )}
      </div>
    </div>
  );
}
