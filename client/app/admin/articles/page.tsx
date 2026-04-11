'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../admin.module.css';

export default function ArticlesPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/articles?page=${p}`, { credentials: 'include' });
    setData(await r.json());
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  async function del(id: string) {
    if (!confirm('Delete this article?')) return;
    setDeleting(id);
    await fetch(`/api/admin/articles/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load(page);
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Articles</h1>
        <Link href="/admin/articles/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Article</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Image</th><th>Title (EN)</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.articles?.map((a: any) => (
                  <tr key={a._id}>
                    <td>{a.thumbnail && <Image src={a.thumbnail} alt="" width={60} height={45} className={styles.imgPreview} />}</td>
                    <td><strong>{a.translations?.en?.title || '—'}</strong></td>
                    <td><span className={`${styles.badge} ${styles.badgeBlue}`}>{a.category}</span></td>
                    <td><span className={`${styles.badge} ${a.translations?.en?.status === 'published' ? styles.badgeGreen : styles.badgeYellow}`}>{a.translations?.en?.status || 'draft'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link href={`/admin/articles/${a._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                        <button onClick={() => del(a._id)} disabled={deleting === a._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === a._id ? '…' : 'Delete'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data?.totalPages > 1 && (
            <div className={styles.pagination}>
              <button className={styles.paginationBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span style={{ fontSize: '0.875rem', color: '#555' }}>Page {page} of {data.totalPages}</span>
              <button className={styles.paginationBtn} disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
