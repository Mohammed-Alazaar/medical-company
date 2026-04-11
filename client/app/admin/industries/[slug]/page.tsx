'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function EditIndustryPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [industry, setIndustry] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [isDraft, setIsDraft] = useState(false);
  const [slideImage, setSlideImage] = useState<File | null>(null);
  const [introImage, setIntroImage] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/industries/${slug}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const ind = d.industry;
        setIndustry(ind);
        setIsDraft(ind.isDraft || false);
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => { const b = ind.Language?.[lang]?.[0] || {}; ld[lang] = { slideTitle: b.slideTitle || '', slideDesc: b.slideDesc || '', introTitle: b.introTitle || '', introDesc: b.introDesc || '' }; });
        setLangData(ld);
      }).finally(() => setLoading(false));
  }, [slug]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this industry?')) return;
    await fetch(`/api/admin/industries/${slug}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/industries');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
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
      const res = await fetch(`/api/admin/industries/${slug}`, { method: 'PUT', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Industry: <code>{slug}</code></h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/industries" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Status</label><select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slide Image</label>
            {industry?.sharedImages?.slideImage && <Image src={industry.sharedImages.slideImage} alt="" width={160} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setSlideImage(e.target.files?.[0] || null)} />
          </div>
          <div className={styles.formGroup}>
            <label>Intro Image</label>
            {industry?.sharedImages?.introImage && <Image src={industry.sharedImages.introImage} alt="" width={160} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setIntroImage(e.target.files?.[0] || null)} />
          </div>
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
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Industry'}</button>
      </form>
    </div>
  );
}
