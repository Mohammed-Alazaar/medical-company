'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [slug, setSlug] = useState('');
  const [isDraft, setIsDraft] = useState(true);
  const [categorySlug, setCategorySlug] = useState('');
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [sketch, setSketch] = useState<File | null>(null);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/product-categories', { credentials: 'include' })
      .then(r => r.json())
      .then(d => setCategories(d.categories || []));
  }, []);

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
      fd.append('isDraft', String(isDraft));
      fd.append('categorySlug', categorySlug);
      if (thumbnail) fd.append('productThumbnail', thumbnail);
      if (sketch) fd.append('productSketch', sketch);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`ProductName_${lang}`, d.ProductName || '');
        fd.append(`ProductNameDesc_${lang}`, d.ProductNameDesc || '');
        fd.append(`ProductDesc_${lang}`, d.ProductDesc || '');
        fd.append(`publish_${lang}`, d.publish || 'false');
      });
      const res = await fetch('/api/admin/products', { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/products/${data.product._id}`);
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Product</h1>
        <Link href="/admin/products" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slug *</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} required placeholder="e.g. dressing-scissors" />
          </div>
          <div className={styles.formGroup}>
            <label>Start as Draft?</label>
            <select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select value={categorySlug} onChange={e => setCategorySlug(e.target.value)}>
              <option value="">— No Category —</option>
              {categories.map((cat: any) => (
                <option key={cat.slug} value={cat.slug}>{cat.name?.EN || cat.slug}</option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Thumbnail Image</label>
            <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
          </div>
          <div className={styles.formGroup}>
            <label>Sketch / SVG Image</label>
            <input type="file" accept="image/*" onChange={e => setSketch(e.target.files?.[0] || null)} />
          </div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => (
            <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Product Name ({lang})</label><input value={langData[lang]?.ProductName || ''} onChange={e => updateLang(lang, 'ProductName', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Short Description ({lang})</label><input value={langData[lang]?.ProductNameDesc || ''} onChange={e => updateLang(lang, 'ProductNameDesc', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Full Description ({lang})</label><textarea value={langData[lang]?.ProductDesc || ''} onChange={e => updateLang(lang, 'ProductDesc', e.target.value)} rows={5} /></div>
            <div className={styles.formGroup}><label><input type="checkbox" checked={langData[lang]?.publish === 'true'} onChange={e => updateLang(lang, 'publish', e.target.checked ? 'true' : 'false')} style={{ marginRight: '0.5rem', width: 'auto' }} />Published in {lang}</label></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create Product'}</button>
      </form>
    </div>
  );
}
