'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../../admin.module.css';

async function compressImage(file: File, maxWidth = 800, quality = 0.82): Promise<File> {
  return new Promise((resolve) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => resolve(new File([blob!], file.name.replace(/\.[^/.]+$/, '.jpg'), { type: 'image/jpeg' })),
        'image/jpeg', quality
      );
    };
    img.src = url;
  });
}

const LANGS = ['EN', 'ES', 'DE', 'TR', 'FR'];
const LANG_LABELS: Record<string, string> = { EN: 'English', ES: 'Español', DE: 'Deutsch', TR: 'Türkçe', FR: 'Français' };
const toLower = (l: string) => l.toLowerCase();

export default function EditTestimonialPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeLang, setActiveLang] = useState('EN');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [industry, setIndustry] = useState('');
  const [rating, setRating] = useState('5');
  const [featured, setFeatured] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [langData, setLangData] = useState<Record<string, Record<string, string>>>({});

  useEffect(() => {
    fetch(`/api/admin/testimonials/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const t = d.testimonial;
        setItem(t);
        setName(t.name || '');
        setCompany(t.company || '');
        setCountry(t.country || '');
        setIndustry(t.industry || '');
        setRating(String(t.rating || 5));
        setFeatured(t.featured || false);
        const ld: Record<string, Record<string, string>> = {};
        LANGS.forEach(lang => { const b = t.translations?.[toLower(lang)] || {}; ld[lang] = { quote: b.quote || '' }; });
        setLangData(ld);
      }).finally(() => setLoading(false));
  }, [id]);

  function update(lang: string, field: string, value: string) { setLangData(p => ({ ...p, [lang]: { ...(p[lang] || {}), [field]: value } })); }

  async function handleDelete() {
    if (!confirm('Delete this testimonial?')) return;
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/testimonials');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('company', company);
      fd.append('country', country);
      fd.append('industry', industry);
      fd.append('rating', rating);
      fd.append('featured', String(featured));
      if (image) fd.append('testimonialImage', await compressImage(image, 800));
      if (logo) fd.append('testimonialLogo', await compressImage(logo, 400));
      LANGS.forEach(lang => {
        const d = langData[lang] || {};
        fd.append(`quote_${toLower(lang)}`, d.quote || '');
      });
      const res = await fetch(`/api/admin/testimonials/${id}`, { method: 'PUT', body: fd, credentials: 'include' });
      if (res.status === 413) throw new Error('File too large even after compression. Please use a smaller image.');
      let data: any = {};
      try { data = await res.json(); } catch { /* non-JSON response */ }
      if (!res.ok) throw new Error(data.error || `Server error (${res.status})`);
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!item) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Testimonial</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/testimonials" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Name</label><input value={name} onChange={e => setName(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Company</label><input value={company} onChange={e => setCompany(e.target.value)} /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Country</label><input value={country} onChange={e => setCountry(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Industry</label><input value={industry} onChange={e => setIndustry(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Rating (1–5)</label><input type="number" min={1} max={5} value={rating} onChange={e => setRating(e.target.value)} /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label>Photo</label>
            {item.image && <Image src={item.image} alt="" width={60} height={60} style={{ borderRadius: '50%', objectFit: 'cover', display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setImage(e.target.files?.[0] || null)} />
          </div>
          <div className={styles.formGroup}>
            <label>Company Logo</label>
            {item.logo && <Image src={item.logo} alt="" width={80} height={40} style={{ objectFit: 'contain', display: 'block', marginBottom: '0.5rem' }} />}
            <input type="file" accept="image/*" onChange={e => setLogo(e.target.files?.[0] || null)} />
          </div>
          <div className={styles.formGroup} style={{ justifyContent: 'flex-end', display: 'flex', alignItems: 'flex-end' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} />
              Featured
            </label>
          </div>
        </div>
        <div className={styles.langTabs}>
          {LANGS.map(l => <button key={l} type="button" className={`${styles.langTab} ${activeLang === l ? styles.active : ''}`} onClick={() => setActiveLang(l)}>{LANG_LABELS[l]}</button>)}
        </div>
        {LANGS.map(lang => (
          <div key={lang} style={{ display: lang === activeLang ? 'block' : 'none' }}>
            <div className={styles.formGroup}><label>Quote ({lang})</label><textarea value={langData[lang]?.quote || ''} onChange={e => update(lang, 'quote', e.target.value)} rows={5} /></div>
          </div>
        ))}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save Testimonial'}</button>
      </form>
    </div>
  );
}
