'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import type { Lang } from '@/lib/types';
import { submitQuoteRequest } from '@/lib/api';
import styles from '../forms.module.css';

const L: Record<string, Record<Lang, string>> = {
  heading: { EN: 'Request a Quote', DE: 'Angebot anfragen', ES: 'Solicitar Cotización', TR: 'Teklif Al', FR: 'Demander un Devis' },
  company: { EN: 'Company Name', DE: 'Firmenname', ES: 'Nombre de Empresa', TR: 'Şirket Adı', FR: "Nom de l'Entreprise" },
  contact: { EN: 'Contact Name', DE: 'Kontaktperson', ES: 'Nombre de Contacto', TR: 'İletişim Kişisi', FR: 'Nom du Contact' },
  email: { EN: 'Email', DE: 'E-Mail', ES: 'Correo', TR: 'E-posta', FR: 'Email' },
  phone: { EN: 'Phone', DE: 'Telefon', ES: 'Teléfono', TR: 'Telefon', FR: 'Téléphone' },
  country: { EN: 'Country', DE: 'Land', ES: 'País', TR: 'Ülke', FR: 'Pays' },
  industry: { EN: 'Industry', DE: 'Branche', ES: 'Industria', TR: 'Sektör', FR: 'Secteur' },
  product: { EN: 'Product Category', DE: 'Produktkategorie', ES: 'Categoría del Producto', TR: 'Ürün Kategorisi', FR: 'Catégorie du Produit' },
  model: { EN: 'Product Model', DE: 'Produktmodell', ES: 'Modelo del Producto', TR: 'Ürün Modeli', FR: 'Modèle du Produit' },
  quantity: { EN: 'Quantity', DE: 'Menge', ES: 'Cantidad', TR: 'Miktar', FR: 'Quantité' },
  message: { EN: 'Additional Information', DE: 'Zusätzliche Informationen', ES: 'Información Adicional', TR: 'Ek Bilgiler', FR: 'Informations Supplémentaires' },
  submit: { EN: 'Request Quote', DE: 'Angebot anfordern', ES: 'Solicitar Cotización', TR: 'Teklif İste', FR: 'Demander Devis' },
  success: { EN: 'Your quote request has been submitted. We will contact you shortly.', DE: 'Ihre Anfrage wurde übermittelt.', ES: 'Su solicitud ha sido enviada.', TR: 'Talebiniz iletildi.', FR: 'Votre demande a été soumise.' },
  error: { EN: 'Something went wrong.', DE: 'Fehler.', ES: 'Error.', TR: 'Hata.', FR: 'Erreur.' },
};
function t(key: string, lang: Lang) { return L[key]?.[lang] || L[key]?.EN || key; }

export default function QuotePage() {
  const params = useParams();
  const lang = (params.lang as string || 'EN').toUpperCase() as Lang;
  const [form, setForm] = useState({ companyName: '', contactName: '', email: '', phone: '', country: '', industry: '', productCategory: '', productModel: '', quantity: '', message: '' });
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
      await submitQuoteRequest(fd);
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
              <div className={styles.field}><label>{t('industry', lang)}</label><input name="industry" type="text" value={form.industry} onChange={update} /></div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}><label>{t('product', lang)}</label><input name="productCategory" type="text" value={form.productCategory} onChange={update} /></div>
              <div className={styles.field}><label>{t('model', lang)}</label><input name="productModel" type="text" value={form.productModel} onChange={update} /></div>
            </div>
            <div className={styles.field}><label>{t('quantity', lang)}</label><input name="quantity" type="text" value={form.quantity} onChange={update} /></div>
            <div className={styles.field}><label>{t('message', lang)}</label><textarea name="message" rows={4} value={form.message} onChange={update} /></div>
            {status === 'error' && <p className={styles.errorMsg}>{t('error', lang)}</p>}
            <button type="submit" className={styles.btn} disabled={status === 'loading'}>{status === 'loading' ? '...' : t('submit', lang)}</button>
          </form>
        )}
      </div>
    </div>
  );
}
