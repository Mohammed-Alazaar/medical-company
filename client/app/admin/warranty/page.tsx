'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function WarrantyPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/warranty?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}><h1 className={styles.pageTitle}>Warranty Registrations</h1></div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Name</th><th>Email</th><th>Serial No</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.registrations?.map((r: any) => (
                  <tr key={r._id}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.serialNo}</td>
                    <td><span className={`${styles.badge} ${r.status === 'done' ? styles.badgeGreen : styles.badgeYellow}`}>{r.status}</span></td>
                    <td style={{ fontSize: '0.8rem', color: '#777' }}>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td><Link href={`/admin/warranty/${r._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>View</Link></td>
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
