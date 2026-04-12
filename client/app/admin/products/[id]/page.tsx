'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === 'new';

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');

  const [slug, setSlug] = useState('');
  const [isDraft, setIsDraft] = useState(false);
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

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/products/${id}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        const p = d.product;
        setProduct(p);
        setSlug(p.slug || '');
        setIsDraft(p.isDraft || false);
        setCategorySlug(p.categorySlug || '');
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => {
          const block = p.Language?.[lang]?.[0] || {};
          ld[lang] = {
            ProductName: block.ProductName || '',
            ProductNameDesc: block.ProductNameDesc || '',
            ProductDesc: block.ProductDesc || '',
            publish: block.publish ? 'true' : 'false',
          };
        });
        setLangData(ld);
      })
      .finally(() => setLoading(false));
  }, [id, isNew]);

  function updateLang(lang: string, field: string, value: string) {
    setLangData(prev => ({ ...prev, [lang]: { ...(prev[lang] || {}), [field]: value } }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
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
      const url = isNew ? '/api/admin/products' : `/api/admin/products/${id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, { method, body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved successfully!');
      if (isNew) router.replace(`/admin/products/${data.product._id}`);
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
        <h1 className={styles.pageTitle}>{isNew ? 'New Product' : 'Edit Product'}</h1>
        <Link href="/admin/products" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>

      {!isNew && product && (
        <div className={styles.actionsBar}>
          {product.Models?.map((m: any) => (
            <Link key={m._id} href={`/admin/products/${id}/models/${m._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>
              Edit: {m.Language?.EN?.[0]?.ModelName || m.slug}
            </Link>
          ))}
          <Link href={`/admin/products/${id}/models/new`} className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSm}`}>+ Add Model</Link>
        </div>
      )}

      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slug *</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} required placeholder="product-slug" />
          </div>
          <div className={styles.formGroup}>
            <label>Status</label>
            <select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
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
            {product?.ProductThumbnail && <Image src={product.ProductThumbnail} alt="" width={120} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
          </div>
          <div className={styles.formGroup}>
            <label>Sketch / SVG Image</label>
            {product?.ProductSketch && <Image src={product.ProductSketch} alt="" width={120} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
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
            <div className={styles.formGroup}>
              <label>Product Name ({lang})</label>
              <input value={langData[lang]?.ProductName || ''} onChange={e => updateLang(lang, 'ProductName', e.target.value)} />
            </div>
            <div className={styles.formGroup}>
              <label>Short Description ({lang})</label>
              <input value={langData[lang]?.ProductNameDesc || ''} onChange={e => updateLang(lang, 'ProductNameDesc', e.target.value)} />
            </div>
            <div className={styles.formGroup}>
              <label>Full Description ({lang})</label>
              <textarea value={langData[lang]?.ProductDesc || ''} onChange={e => updateLang(lang, 'ProductDesc', e.target.value)} rows={6} />
            </div>
            <div className={styles.formGroup}>
              <label>
                <input type="checkbox" checked={langData[lang]?.publish === 'true'} onChange={e => updateLang(lang, 'publish', e.target.checked ? 'true' : 'false')} style={{ marginRight: '0.5rem', width: 'auto' }} />
                Published in {lang}
              </label>
            </div>
          </div>
        ))}

        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>
          {saving ? 'Saving…' : 'Save Product'}
        </button>
      </form>
    </div>
  );
}
