'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../admin.module.css';

export default function CaseStudiesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/case-studies', { credentials: 'include' });
    const d = await r.json();
    setItems(d.caseStudies || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm('Delete this case study?')) return;
    setDeleting(id);
    await fetch(`/api/admin/case-studies/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Case Studies</h1>
        <Link href="/admin/case-studies/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Case Study</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Thumbnail</th><th>Title (EN)</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map(cs => (
                <tr key={cs._id}>
                  <td>{cs.thumbnail ? <Image src={cs.thumbnail} alt="" width={60} height={40} style={{ borderRadius: 4, objectFit: 'cover' }} /> : '—'}</td>
                  <td>{cs.translations?.en?.title || cs.title || '—'}</td>
                  <td><span className={`${styles.badge} ${cs.status === 'draft' ? styles.badgeYellow : styles.badgeGreen}`}>{cs.status || 'draft'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/case-studies/${cs._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(cs._id)} disabled={deleting === cs._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === cs._id ? '…' : 'Delete'}</button>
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
