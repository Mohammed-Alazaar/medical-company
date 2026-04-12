'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../admin.module.css';

export default function ProductsPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load(p: number) {
    setLoading(true);
    const r = await fetch(`/api/admin/products?page=${p}`, { credentials: 'include' });
    const d = await r.json();
    setData(d);
    setLoading(false);
  }

  useEffect(() => { load(page); }, [page]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return;
    setDeleting(id);
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load(page);
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Products</h1>
        <Link href="/admin/products/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Product</Link>
      </div>

      {loading ? <div className={styles.loading}>Loading…</div> : (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead><tr><th>Image</th><th>Name</th><th>Slug</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {data?.products?.map((p: any) => {
                  const block = p.Language?.EN?.[0];
                  return (
                    <tr key={p._id}>
                      <td>
                        {p.ProductThumbnail && <Image src={p.ProductThumbnail} alt="" width={60} height={45} className={styles.imgPreview} />}
                      </td>
                      <td><strong>{block?.ProductName || '—'}</strong><br /><small style={{ color: '#999' }}>{block?.ProductNameDesc}</small></td>
                      <td><code style={{ fontSize: '0.78rem' }}>{p.slug}</code></td>
                      <td><small style={{ color: '#666' }}>{p.categorySlug || '—'}</small></td>
                      <td>
                        <span className={`${styles.badge} ${p.isDraft ? styles.badgeYellow : styles.badgeGreen}`}>
                          {p.isDraft ? 'Draft' : 'Published'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <Link href={`/admin/products/${p._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                          <Link href={`/admin/products/${p._id}/models/new`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>+ Model</Link>
                          <button onClick={() => handleDelete(p._id)} disabled={deleting === p._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>
                            {deleting === p._id ? '…' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
