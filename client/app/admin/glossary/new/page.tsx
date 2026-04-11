'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };
// Glossary API uses lowercase lang keys
const toLower = (l: string) => l.toLowerCase();

export default function NewGlossaryTermPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [category, setCategory] = useState('');
  const [letter, setLetter] = useState('');
  const [isDraft, setIsDraft] = useState(true);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const body: any = { category, letter, isDraft };
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        body[`term_${toLower(lang)}`] = d.term || '';
        body[`definition_${toLower(lang)}`] = d.definition || '';
      });
      const res = await fetch('/api/admin/glossary', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/glossary/${data.term._id}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New Glossary Term</h1>
        <Link href="/admin/glossary" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Category</label><input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Medical Devices" /></div>
          <div className={styles.formGroup}><label>Letter</label><input value={letter} onChange={e => setLetter(e.target.value.toUpperCase())} maxLength={1} placeholder="A" /></div>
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
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create Term'}</button>
      </form>
    </div>
  );
}
