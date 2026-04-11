'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function DistributorApplicationsPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/distributor-applications?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  const statusColors: Record<string, string> = { new: styles.badgeBlue, under_review: styles.badgeYellow, accepted: styles.badgeGreen, rejected: styles.badgeRed };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Distributor Applications</h1></div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Company</th><th>Contact</th><th>Email</th><th>Country</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.applications?.map((a: any) => (
                  <tr key={a._id}>
                    <td>{a.companyName}</td>
                    <td>{a.contactName}</td>
                    <td>{a.email}</td>
                    <td>{a.country}</td>
                    <td><span className={`${styles.badge} ${statusColors[a.status] || styles.badgeGray}`}>{a.status.replace('_', ' ')}</span></td>
                    <td style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td><Link href={`/admin/distributor-applications/${a._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>View</Link></td>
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
