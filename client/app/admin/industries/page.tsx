'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function IndustriesPage() {
  const [industries, setIndustries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/industries', { credentials: 'include' });
    const d = await r.json();
    setIndustries(d.industries || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(slug: string) {
    if (!confirm('Delete this industry?')) return;
    setDeleting(slug);
    await fetch(`/api/admin/industries/${slug}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Industries</h1>
        <Link href="/admin/industries/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Industry</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Slug</th><th>Title (EN)</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {industries.map(ind => (
                <tr key={ind.slug}>
                  <td><code style={{ fontSize: '0.78rem' }}>{ind.slug}</code></td>
                  <td>{ind.Language?.EN?.[0]?.slideTitle || '—'}</td>
                  <td><span className={`${styles.badge} ${ind.isDraft ? styles.badgeYellow : styles.badgeGreen}`}>{ind.isDraft ? 'Draft' : 'Published'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/industries/${ind.slug}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(ind.slug)} disabled={deleting === ind.slug} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === ind.slug ? '…' : 'Delete'}</button>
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
