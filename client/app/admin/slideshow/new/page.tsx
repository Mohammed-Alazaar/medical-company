'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['en', 'es', 'de', 'tr', 'fr'];
const LANG_LABELS: Record<string, string> = { en: 'English', es: 'Español', de: 'Deutsch', tr: 'Türkçe', fr: 'Français' };

export default function NewSlidePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('en');
  const [image, setImage] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      if (image) fd.append('slideImage', image);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`title_${lang}`, d.title || '');
        fd.append(`desc_${lang}`, d.desc || '');
        fd.append(`buttonLabel_${lang}`, d.buttonLabel || '');
        fd.append(`buttonLink_${lang}`, d.buttonLink || '');
        fd.append(`status_${lang}`, d.status || 'draft');
      });
      const res = await fetch('/api/admin/slideshow', { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace('/admin/slideshow');
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Slide</h1>
        <Link href="/admin/slideshow" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}><label>Slide Image</label><input type="file" accept="image/*" onChange={e => setImage(e.target.files?.[0] || null)} required /></div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Title ({lang})</label><input value={langData[lang]?.title || ''} onChange={e => update(lang, 'title', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Description ({lang})</label><textarea value={langData[lang]?.desc || ''} onChange={e => update(lang, 'desc', e.target.value)} rows={3} /></div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}><label>Button Label ({lang})</label><input value={langData[lang]?.buttonLabel || ''} onChange={e => update(lang, 'buttonLabel', e.target.value)} /></div>
              <div className={styles.formGroup}><label>Button Link ({lang})</label><input value={langData[lang]?.buttonLink || ''} onChange={e => update(lang, 'buttonLink', e.target.value)} placeholder="/en/products/..." /></div>
            </div>
            <div className={styles.formGroup}><label>Status ({lang})</label><select value={langData[lang]?.status || 'draft'} onChange={e => update(lang, 'status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create Slide'}</button>
      </form>
    </div>
  );
}
