'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function EditProductCategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [sortOrder, setSortOrder] = useState('0');
  const [names, setNames] = useState<Record<string, string>>({});
  const [descs, setDescs] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`/api/admin/product-categories/${slug}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        const cat = d.category;
        setSortOrder(String(cat.sortOrder ?? 0));
        const n: Record<string, string> = {};
        const dc: Record<string, string> = {};
        LANGS.forEach(l => { n[l] = cat.name?.[l] || ''; dc[l] = cat.description?.[l] || ''; });
        setNames(n);
        setDescs(dc);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const body: Record<string, string> = { sortOrder };
      LANGS.forEach(l => {
        body[`name_${l}`] = names[l] || '';
        body[`desc_${l}`] = descs[l] || '';
      });
      const res = await fetch(`/api/admin/product-categories/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this category? Products using it will lose their category assignment.')) return;
    await fetch(`/api/admin/product-categories/${slug}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/product-categories');
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Category: <code>{slug}</code></h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/product-categories" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slug</label>
            <input value={slug} disabled style={{ background: '#f5f5f5', cursor: 'not-allowed' }} />
          </div>
          <div className={styles.formGroup}>
            <label>Sort Order</label>
            <input type="number" value={sortOrder} onChange={e => setSortOrder(e.target.value)} min="0" />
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
              <label>Category Name ({lang})</label>
              <input value={names[lang] || ''} onChange={e => setNames(p => ({ ...p, [lang]: e.target.value }))} />
            </div>
            <div className={styles.formGroup}>
              <label>Description ({lang})</label>
              <textarea value={descs[lang] || ''} onChange={e => setDescs(p => ({ ...p, [lang]: e.target.value }))} rows={3} />
            </div>
          </div>
        ))}

        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
