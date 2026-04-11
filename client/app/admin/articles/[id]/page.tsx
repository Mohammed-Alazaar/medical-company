'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

const LANGS = ['en', 'es', 'de', 'tr', 'fr'];
const LANG_LABELS: Record<string, string> = { en: 'English', es: 'Español', de: 'Deutsch', tr: 'Türkçe', fr: 'Français' };
const CATEGORIES = ['News', 'Products', 'Industries', 'Company', 'Tutorials', 'Scientific', 'Other'];

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('en');
  const [category, setCategory] = useState('News');
  const [author, setAuthor] = useState('');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/articles/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const a = d.article;
        setArticle(a);
        setCategory(a.category || 'News');
        setAuthor(a.author || '');
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => { const t = a.translations?.[lang] || {}; ld[lang] = { title: t.title || '', slug: t.slug || '', summary: t.summary || '', body: t.body || '', status: t.status || 'draft' }; });
        setLangData(ld);
      }).finally(() => setLoading(false));
  }, [id]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this article?')) return;
    await fetch(`/api/admin/articles/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/articles');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('author', author);
      fd.append('category', category);
      if (thumbnail) fd.append('thumbnail', thumbnail);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`title_${lang}`, d.title || '');
        fd.append(`slug_${lang}`, d.slug || '');
        fd.append(`summary_${lang}`, d.summary || '');
        fd.append(`body_${lang}`, d.body || '');
        fd.append(`status_${lang}`, d.status || 'draft');
      });
      const res = await fetch(`/api/admin/articles/${id}`, { method: 'PUT', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Article</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/articles" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Author</label><input value={author} onChange={e => setAuthor(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Category</label><select value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className={styles.formGroup}>
          <label>Thumbnail</label>
          {article?.thumbnail && <Image src={article.thumbnail} alt="" width={120} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
          <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Title ({lang})</label><input value={langData[lang]?.title || ''} onChange={e => update(lang, 'title', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Slug ({lang})</label><input value={langData[lang]?.slug || ''} onChange={e => update(lang, 'slug', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Summary ({lang})</label><textarea value={langData[lang]?.summary || ''} onChange={e => update(lang, 'summary', e.target.value)} rows={3} /></div>
            <div className={styles.formGroup}><label>Body ({lang})</label><textarea value={langData[lang]?.body || ''} onChange={e => update(lang, 'body', e.target.value)} rows={10} /></div>
            <div className={styles.formGroup}><label>Status ({lang})</label><select value={langData[lang]?.status || 'draft'} onChange={e => update(lang, 'status', e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Article'}</button>
      </form>
    </div>
  );
}
