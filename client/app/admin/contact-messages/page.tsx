'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function ContactMessagesPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/contact-messages?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Contact Messages</h1></div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Name</th><th>Email</th><th>Subject</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.messages?.map((m: any) => (
                  <tr key={m._id}>
                    <td>{m.firstName} {m.lastName}</td>
                    <td>{m.email}</td>
                    <td>{m.subject}</td>
                    <td><span className={`${styles.badge} ${m.isDone ? styles.badgeGreen : styles.badgeYellow}`}>{m.isDone ? 'Done' : 'Pending'}</span></td>
                    <td style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(m.dateSubmitted).toLocaleDateString()}</td>
                    <td><Link href={`/admin/contact-messages/${m._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>View</Link></td>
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
