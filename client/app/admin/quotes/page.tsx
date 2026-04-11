'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function QuotesPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/quotes?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  const statusColors: Record<string, string> = { new: styles.badgeBlue, contacted: styles.badgeYellow, closed: styles.badgeGreen };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Quote Requests</h1></div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Company</th><th>Email</th><th>Country</th><th>Product</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.quotes?.map((q: any) => (
                  <tr key={q._id}>
                    <td>{q.companyName}</td>
                    <td>{q.email}</td>
                    <td>{q.country}</td>
                    <td style={{ fontSize: '0.8rem' }}>{q.productCategory}</td>
                    <td><span className={`${styles.badge} ${statusColors[q.status] || styles.badgeGray}`}>{q.status}</span></td>
                    <td style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(q.createdAt).toLocaleDateString()}</td>
                    <td><Link href={`/admin/quotes/${q._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>View</Link></td>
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
