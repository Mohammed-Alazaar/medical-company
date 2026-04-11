'use client';

import { useState, useEffect } from 'react';
import styles from '../admin.module.css';

export default function NewsletterPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/newsletter?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  async function del(id: string) {
    if (!confirm('Remove this subscriber?')) return;
    setDeleting(id);
    await fetch(`/api/admin/newsletter/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load(page);
  }

  async function exportCsv() {
    const r = await fetch('/api/admin/newsletter/export', { credentials: 'include' });
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'subscribers.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Newsletter Subscribers</h1>
        <button onClick={exportCsv} className={`${styles.btn} ${styles.btnSuccess}`}>Export CSV</button>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Email</th><th>Language</th><th>Country</th><th>Subscribed</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.subscribers?.map((s: any) => (
                  <tr key={s._id}>
                    <td>{s.email}</td>
                    <td>{s.language || '—'}</td>
                    <td>{s.geoLocation?.country || '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(s.subscribedAt).toLocaleDateString()}</td>
                    <td><button onClick={() => del(s._id)} disabled={deleting === s._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === s._id ? '…' : 'Delete'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data?.totalPages > 1 && (
            <div className={styles.pagination}>
              <button className={styles.paginationBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ fontSize: '0.875rem', color: '#555' }}>Page {page} / {data.totalPages}</span>
              <button className={styles.paginationBtn} disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
