'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function ProductCategoriesPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/product-categories', { credentials: 'include' });
    const d = await r.json();
    setData(d.categories || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(slug: string) {
    if (!confirm('Delete this category? Products using it will lose their category assignment.')) return;
    setDeleting(slug);
    await fetch(`/api/admin/product-categories/${slug}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Product Categories</h1>
        <Link href="/admin/product-categories/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Category</Link>
      </div>

      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Slug</th>
                <th>Name (EN)</th>
                <th>Name (DE)</th>
                <th>Sort Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>No categories yet</td></tr>
              )}
              {data.map((cat: any) => (
                <tr key={cat.slug}>
                  <td><code style={{ fontSize: '0.78rem' }}>{cat.slug}</code></td>
                  <td><strong>{cat.name?.EN || '—'}</strong></td>
                  <td>{cat.name?.DE || '—'}</td>
                  <td>{cat.sortOrder ?? 0}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/product-categories/${cat.slug}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => handleDelete(cat.slug)} disabled={deleting === cat.slug} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>
                        {deleting === cat.slug ? '…' : 'Delete'}
                      </button>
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
