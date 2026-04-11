'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };
const toLower = (l: string) => l.toLowerCase();

export default function NewTestimonialPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [industry, setIndustry] = useState('');
  const [rating, setRating] = useState('5');
  const [featured, setFeatured] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('company', company);
      fd.append('country', country);
      fd.append('industry', industry);
      fd.append('rating', rating);
      fd.append('featured', String(featured));
      if (image) fd.append('testimonialImage', image);
      if (logo) fd.append('testimonialLogo', logo);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`quote_${toLower(lang)}`, d.quote || '');
      });
      const res = await fetch('/api/admin/testimonials', { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/testimonials/${data.testimonial._id}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Testimonial</h1>
        <Link href="/admin/testimonials" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Name *</label><input value={name} onChange={e => setName(e.target.value)} required /></div>
          <div className={styles.formGroup}><label>Company</label><input value={company} onChange={e => setCompany(e.target.value)} /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Country</label><input value={country} onChange={e => setCountry(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Industry</label><input value={industry} onChange={e => setIndustry(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Rating (1–5)</label><input type="number" min={1} max={5} value={rating} onChange={e => setRating(e.target.value)} /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Photo</label><input type="file" accept="image/*" onChange={e => setImage(e.target.files?.[0] || null)} /></div>
          <div className={styles.formGroup}><label>Company Logo</label><input type="file" accept="image/*" onChange={e => setLogo(e.target.files?.[0] || null)} /></div>
          <div className={styles.formGroup} style={{ justifyContent: 'flex-end', display: 'flex', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} />
              Featured
            </label>
          </div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Quote ({lang})</label><textarea value={langData[lang]?.quote || ''} onChange={e => update(lang, 'quote', e.target.value)} rows={5} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create Testimonial'}</button>
      </form>
    </div>
  );
}
