'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };
const toLower = (l: string) => l.toLowerCase();

export default function EditCaseStudyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [cs, setCs] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [status, setStatus] = useState('draft');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/case-studies/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const item = d.caseStudy;
        setCs(item);
        setStatus(item.status || 'draft');
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => {
          const b = item.translations?.[toLower(lang)] || {};
          ld[lang] = { title: b.title || '', summary: b.summary || '', clientProfile: b.clientProfile || '', problem: b.problem || '', solution: b.solution || '', results: b.results || '' };
        });
        setLangData(ld);
      }).finally(() => setLoading(false));
  }, [id]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this case study?')) return;
    await fetch(`/api/admin/case-studies/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/case-studies');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      fd.append('status', status);
      if (thumbnail) fd.append('thumbnail', thumbnail);
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`title_${toLower(lang)}`, d.title || '');
        fd.append(`summary_${toLower(lang)}`, d.summary || '');
        fd.append(`clientProfile_${toLower(lang)}`, d.clientProfile || '');
        fd.append(`problem_${toLower(lang)}`, d.problem || '');
        fd.append(`solution_${toLower(lang)}`, d.solution || '');
        fd.append(`results_${toLower(lang)}`, d.results || '');
        fd.append(`status_${toLower(lang)}`, status);
      });
      const res = await fetch(`/api/admin/case-studies/${id}`, { method: 'PUT', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!cs) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Case Study</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/case-studies" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Status</label><select value={status} onChange={e => setStatus(e.target.value)}><option value="draft">Draft</option><option value="published">Published</option></select></div>
          <div className={styles.formGroup}>
            <label>Thumbnail</label>
            {cs.thumbnail && <Image src={cs.thumbnail} alt="" width={160} height={90} className={styles.imgPreview} style={{ display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setThumbnail(e.target.files?.[0] || null)} />
          </div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Title ({lang})</label><input value={langData[lang]?.title || ''} onChange={e => update(lang, 'title', e.target.value)} /></div>
            <div className={styles.formGroup}><label>Summary ({lang})</label><textarea value={langData[lang]?.summary || ''} onChange={e => update(lang, 'summary', e.target.value)} rows={3} /></div>
            <div className={styles.formGroup}><label>Client Profile ({lang})</label><textarea value={langData[lang]?.clientProfile || ''} onChange={e => update(lang, 'clientProfile', e.target.value)} rows={3} /></div>
            <div className={styles.formGroup}><label>Problem ({lang})</label><textarea value={langData[lang]?.problem || ''} onChange={e => update(lang, 'problem', e.target.value)} rows={4} /></div>
            <div className={styles.formGroup}><label>Solution ({lang})</label><textarea value={langData[lang]?.solution || ''} onChange={e => update(lang, 'solution', e.target.value)} rows={4} /></div>
            <div className={styles.formGroup}><label>Results ({lang})</label><textarea value={langData[lang]?.results || ''} onChange={e => update(lang, 'results', e.target.value)} rows={4} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Case Study'}</button>
      </form>
    </div>
  );
}
