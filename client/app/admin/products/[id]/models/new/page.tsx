'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function NewModelPage() {
  const { id: productId } = useParams<{ id: string }>();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [slug, setSlug] = useState('');
  const [productCode, setProductCode] = useState('');
  const [availableSizes, setAvailableSizes] = useState('');
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});
  const [thumbnail, setThumbnail] = useState<File | null>(null);

  function updateLang(lang: string, field: string, value: string) {
    setLangData(prev => ({ ...prev, [lang]: { ...(prev[lang] || {}), [field]: value } }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('slug', slug);
      fd.append('productCode', productCode);
      fd.append('availableSizes', availableSizes);
      if (thumbnail) fd.append('modelThumbnail', thumbnail);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`ModelName_${lang}`, d.ModelName || '');
        fd.append(`ModelNameDesc_${lang}`, d.ModelNameDesc || '');
        fd.append(`ModelDesc_${lang}`, d.ModelDesc || '');
        fd.append(`publish_${lang}`, d.publish || 'false');
      });
      const res = await fetch(`/api/admin/products/${productId}/models`, { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/products/${productId}`);
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Add Model</h1>
        <Link href={`/admin/products/${productId}`} className={`${styles.btn} ${styles.btnSecondary}`}>← Back to Product</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Model Slug *</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} required placeholder="e.g. dressing-scissors-straight-sharp" />
          </div>
          <div className={styles.formGroup}>
            <label>Thumbnail</label>
            <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
          </div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Product Code <small style={{ color: '#888' }}>(catalogue reference, e.g. SCR-104-14)</small></label>
            <input value={productCode} onChange={e => setProductCode(e.target.value)} placeholder="e.g. SCR-104-14" />
          </div>
          <div className={styles.formGroup}>
            <label>Available Sizes <small style={{ color: '#888' }}>(e.g. 14cm, 15cm, 18cm)</small></label>
            <input value={availableSizes} onChange={e => setAvailableSizes(e.target.value)} placeholder="e.g. 14cm, 15cm, 18cm" />
          </div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Model Name ({lang})</label><input value={langData[lang]?.ModelName || ''} onChange={e => updateLang(lang, 'ModelName', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Short Description ({lang})</label><input value={langData[lang]?.ModelNameDesc || ''} onChange={e => updateLang(lang, 'ModelNameDesc', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Full Description ({lang})</label><textarea value={langData[lang]?.ModelDesc || ''} onChange={e => updateLang(lang, 'ModelDesc', e.target.value)} rows={5} /></div>
            <div className={styles.formGroup}><label><input type="checkbox" checked={langData[lang]?.publish === 'true'} onChange={e => updateLang(lang, 'publish', e.target.checked ? 'true' : 'false')} style={{ marginRight: '0.5rem', width: 'auto' }} />Published in {lang}</label></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Adding…' : 'Add Model'}</button>
      </form>
    </div>
  );
}
