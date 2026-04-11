'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };
const toLower = (l: string) => l.toLowerCase();

export default function EditGlossaryTermPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [term, setTerm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [category, setCategory] = useState('');
  const [letter, setLetter] = useState('');
  const [isDraft, setIsDraft] = useState(false);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/glossary/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const t = d.term;
        setTerm(t);
        setCategory(t.category || '');
        setLetter(t.letter || '');
        setIsDraft(t.isDraft || false);
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => { const b = t.translations?.[toLower(lang)] || {}; ld[lang] = { term: b.term || '', definition: b.definition || '' }; });
        setLangData(ld);
      }).finally(() => setLoading(false));
  }, [id]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this term?')) return;
    await fetch(`/api/admin/glossary/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/glossary');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const body: any = { category, letter, isDraft };
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        body[`term_${toLower(lang)}`] = d.term || '';
        body[`definition_${toLower(lang)}`] = d.definition || '';
      });
      const res = await fetch(`/api/admin/glossary/${id}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!term) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Glossary Term</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/glossary" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Category</label><input value={category} onChange={e => setCategory(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Letter</label><input value={letter} onChange={e => setLetter(e.target.value.toUpperCase())} maxLength={1} /></div>
          <div className={styles.formGroup}><label>Status</label><select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Term ({lang})</label><input value={langData[lang]?.term || ''} onChange={e => update(lang, 'term', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Definition ({lang})</label><textarea value={langData[lang]?.definition || ''} onChange={e => update(lang, 'definition', e.target.value)} rows={5} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Term'}</button>
      </form>
    </div>
  );
}
