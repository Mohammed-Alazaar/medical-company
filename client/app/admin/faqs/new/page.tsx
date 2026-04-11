'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };

export default function NewFaqPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [category, setCategory] = useState('');
  const [order, setOrder] = useState('0');
  const [isDraft, setIsDraft] = useState(true);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }
  const toLower = (l: string) => l.toLowerCase();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const body: any = { category, order: Number(order), isDraft };
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        body[`question_${toLower(lang)}`] = d.question || '';
        body[`answer_${toLower(lang)}`] = d.answer || '';
      });
      const res = await fetch('/api/admin/faqs', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/faqs/${data.faq._id}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New FAQ</h1>
        <Link href="/admin/faqs" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Category</label><input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. General" /></div>
          <div className={styles.formGroup}><label>Order</label><input type="number" value={order} onChange={e => setOrder(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Status</label><select value={isDraft ? 'draft' : 'published'} onChange={e => setIsDraft(e.target.value === 'draft')}><option value="draft">Draft</option><option value="published">Published</option></select></div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Question ({lang})</label><input value={langData[lang]?.question || ''} onChange={e => update(lang, 'question', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Answer ({lang})</label><textarea value={langData[lang]?.answer || ''} onChange={e => update(lang, 'answer', e.target.value)} rows={5} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create FAQ'}</button>
      </form>
    </div>
  );
}
