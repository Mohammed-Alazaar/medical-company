'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../admin.module.css';

export default function SlideshowPage() {
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/slideshow', { credentials: 'include' });
    const d = await r.json();
    setSlides(d.slides || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm('Delete this slide?')) return;
    setDeleting(id);
    await fetch(`/api/admin/slideshow/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Slideshow</h1>
        <Link href="/admin/slideshow/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Slide</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Image</th><th>Title (EN)</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {slides.map(s => (
                <tr key={s._id}>
                  <td>{s.image && <Image src={s.image} alt="" width={80} height={50} className={styles.imgPreview} />}</td>
                  <td>{s.translations?.en?.title || '—'}</td>
                  <td><span className={`${styles.badge} ${s.translations?.en?.status === 'published' ? styles.badgeGreen : styles.badgeYellow}`}>{s.translations?.en?.status || 'draft'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/slideshow/${s._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(s._id)} disabled={deleting === s._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === s._id ? '…' : 'Delete'}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
