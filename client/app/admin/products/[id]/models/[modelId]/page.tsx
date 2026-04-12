'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function EditModelPage() {
  const { id: productId, modelId } = useParams<{ id: string; modelId: string }>();
  const router = useRouter();
  const [model, setModel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [slug, setSlug] = useState('');
  const [productCode, setProductCode] = useState('');
  const [availableSizes, setAvailableSizes] = useState('');
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});
  const [thumbnail, setThumbnail] = useState<File | null>(null);

  useEffect(() => {
    fetch(`/api/admin/products/${productId}/models/${modelId}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        const m = d.model;
        setModel(m);
        setSlug(m.slug || '');
        setProductCode(m.productCode || '');
        setAvailableSizes(m.availableSizes || '');
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => {
          const b = m.Language?.[lang]?.[0] || {};
          ld[lang] = { ModelName: b.ModelName || '', ModelNameDesc: b.ModelNameDesc || '', ModelDesc: b.ModelDesc || '', publish: b.publish ? 'true' : 'false' };
        });
        setLangData(ld);
      })
      .finally(() => setLoading(false));
  }, [productId, modelId]);

  function updateLang(lang: string, field: string, value: string) {
    setLangData(prev => ({ ...prev, [lang]: { ...(prev[lang] || {}), [field]: value } }));
  }

  async function handleDelete() {
    if (!confirm('Delete this model?')) return;
    await fetch(`/api/admin/products/${productId}/models/${modelId}`, { method: 'DELETE', credentials: 'include' });
    router.replace(`/admin/products/${productId}`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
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
      const res = await fetch(`/api/admin/products/${productId}/models/${modelId}`, { method: 'PUT', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Model</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href={`/admin/products/${productId}`} className={`${styles.btn} ${styles.btnSecondary}`}>← Back to Product</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete Model</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slug</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} />
          </div>
          <div className={styles.formGroup}>
            <label>Thumbnail</label>
            {model?.ModelThumbnail && <Image src={model.ModelThumbnail} alt="" width={100} height={75} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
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
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Model'}</button>
      </form>
    </div>
  );
}
