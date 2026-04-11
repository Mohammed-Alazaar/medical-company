'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../admin.module.css';

export default function TestimonialsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/testimonials', { credentials: 'include' });
    const d = await r.json();
    setItems(d.testimonials || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm('Delete this testimonial?')) return;
    setDeleting(id);
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Testimonials</h1>
        <Link href="/admin/testimonials/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Testimonial</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Image</th><th>Name</th><th>Company</th><th>Country</th><th>Rating</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(t => (
                <tr key={t._id}>
                  <td>{t.image ? <Image src={t.image} alt="" width={40} height={40} style={{ borderRadius: '50%', objectFit: 'cover' }} /> : '—'}</td>
                  <td>{t.name || '—'}</td>
                  <td>{t.company || '—'}</td>
                  <td>{t.country || '—'}</td>
                  <td>{'★'.repeat(t.rating || 5)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/testimonials/${t._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(t._id)} disabled={deleting === t._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === t._id ? '…' : 'Delete'}</button>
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
