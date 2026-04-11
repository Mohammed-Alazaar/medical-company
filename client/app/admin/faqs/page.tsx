'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function FaqsPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/faqs', { credentials: 'include' });
    const d = await r.json();
    setFaqs(d.faqs || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm('Delete this FAQ?')) return;
    setDeleting(id);
    await fetch(`/api/admin/faqs/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>FAQs</h1>
        <Link href="/admin/faqs/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New FAQ</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Category</th><th>Question (EN)</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {faqs.map(faq => (
                <tr key={faq._id}>
                  <td><code style={{ fontSize: '0.78rem' }}>{faq.category || '—'}</code></td>
                  <td style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{faq.translations?.en?.question || '—'}</td>
                  <td>{faq.order ?? '—'}</td>
                  <td><span className={`${styles.badge} ${faq.isDraft ? styles.badgeYellow : styles.badgeGreen}`}>{faq.isDraft ? 'Draft' : 'Published'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/faqs/${faq._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(faq._id)} disabled={deleting === faq._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === faq._id ? '…' : 'Delete'}</button>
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
