'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function NewIndustryPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [slug, setSlug] = useState('');
  const [isDraft, setIsDraft] = useState(true);
  const [slideImage, setSlideImage] = useState<File | null>(null);
  const [introImage, setIntroImage] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('slug', slug);
      fd.append('isDraft', String(isDraft));
      if (slideImage) fd.append('slideImage', slideImage);
      if (introImage) fd.append('introImage', introImage);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`slideTitle_${lang}`, d.slideTitle || '');
        fd.append(`slideDesc_${lang}`, d.slideDesc || '');
        fd.append(`introTitle_${lang}`, d.introTitle || '');
        fd.append(`introDesc_${lang}`, d.introDesc || '');
      });
      const res = await fetch('/api/admin/industries', { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/industries/${slug}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Industry</h1>
        <Link href="/admin/industries" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Slug *</label><input value={slug} onChange={e => setSlug(e.target.value)} required placeholder="e.g. pharmaceutical" /></div>
          <div className={styles.formGroup}><label>Status</label><select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Slide Image</label><input type="file" accept="image/*" onChange={e => setSlideImage(e.target.files?.[0] || null)} /></div>
          <div className={styles.formGroup}><label>Intro Image</label><input type="file" accept="image/*" onChange={e => setIntroImage(e.target.files?.[0] || null)} /></div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Slide Title ({lang})</label><input value={langData[lang]?.slideTitle || ''} onChange={e => update(lang, 'slideTitle', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Slide Description ({lang})</label><textarea value={langData[lang]?.slideDesc || ''} onChange={e => update(lang, 'slideDesc', e.target.value)} rows={3} /></div>
            <div className={styles.formGroup}><label>Intro Title ({lang})</label><input value={langData[lang]?.introTitle || ''} onChange={e => update(lang, 'introTitle', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Intro Description ({lang})</label><textarea value={langData[lang]?.introDesc || ''} onChange={e => update(lang, 'introDesc', e.target.value)} rows={4} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create Industry'}</button>
      </form>
    </div>
  );
}
