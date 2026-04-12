'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function NewProductCategoryPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [slug, setSlug] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [activeLang, setActiveLang] = useState('EN');
  const [names, setNames] = useState<Record<string, string>>({});
  const [descs, setDescs] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body: Record<string, string> = { slug, sortOrder };
      LANGS.forEach(l => {
        body[`name_${l}`] = names[l] || '';
        body[`desc_${l}`] = descs[l] || '';
      });
      const res = await fetch('/api/admin/product-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace('/admin/product-categories');
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Product Category</h1>
        <Link href="/admin/product-categories" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Slug * <small style={{ color: '#888' }}>(unique, no spaces, e.g. scissors)</small></label>
            <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'))} required placeholder="e.g. scissors" />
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
              <label>Category Name ({lang}) {lang === 'EN' && '*'}</label>
              <input value={names[lang] || ''} onChange={e => setNames(p => ({ ...p, [lang]: e.target.value }))} required={lang === 'EN'} placeholder={lang === 'EN' ? 'e.g. Scissors' : ''} />
            </div>
            <div className={styles.formGroup}>
              <label>Description ({lang})</label>
              <textarea value={descs[lang] || ''} onChange={e => setDescs(p => ({ ...p, [lang]: e.target.value }))} rows={3} />
            </div>
          </div>
        ))}

        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>
          {saving ? 'Creating…' : 'Create Category'}
        </button>
      </form>
    </div>
  );
}
