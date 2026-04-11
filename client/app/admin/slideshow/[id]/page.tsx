'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

const LANGS = ['en', 'es', 'de', 'tr', 'fr'];
const LANG_LABELS: Record<string, string> = { en: 'English', es: 'Español', de: 'Deutsch', tr: 'Türkçe', fr: 'Français' };

export default function EditSlidePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [slide, setSlide] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('en');
  const [image, setImage] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/slideshow/${id}`, { credentials: 'include' }).then(r => r.json()).then(d => {
      const s = d.slide;
      setSlide(s);
      const ld: Record<string, Record<string, string>> = {};
      LANGS.forEach(lang => { const t = s.translations?.[lang] || {}; ld[lang] = { title: t.title || '', desc: t.desc || '', buttonLabel: t.buttonLabel || '', buttonLink: t.buttonLink || '', status: t.status || 'draft' }; });
      setLangData(ld);
    }).finally(() => setLoading(false));
  }, [id]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this slide?')) return;
    await fetch(`/api/admin/slideshow/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/slideshow');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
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
      const res = await fetch(`/api/admin/slideshow/${id}`, { method: 'PUT', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Slide</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/slideshow" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label>Slide Image</label>
          {slide?.image && <Image src={slide.image} alt="" width={200} height={120} style={{ display: 'block', marginBottom: '0.5rem', objectFit: 'cover', borderRadius: 8 }} />}
          <input type="file" accept="image/*" onChange={e => setImage(e.target.files?.[0] || null)} />
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Title</label><input value={langData[lang]?.title || ''} onChange={e => update(lang, 'title', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Description</label><textarea value={langData[lang]?.desc || ''} onChange={e => update(lang, 'desc', e.target.value)} rows={3} /></div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}><label>Button Label</label><input value={langData[lang]?.buttonLabel || ''} onChange={e => update(lang, 'buttonLabel', e.target.value)} /></div>
              <div className={styles.formGroup}><label>Button Link</label><input value={langData[lang]?.buttonLink || ''} onChange={e => update(lang, 'buttonLink', e.target.value)} /></div>
            </div>
            <div className={styles.formGroup}><label>Status</label><select value={langData[lang]?.status || 'draft'} onChange={e => update(lang, 'status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Slide'}</button>
      </form>
    </div>
  );
}
