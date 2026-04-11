'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

export default function GlossaryPage() {
  const [terms, setTerms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/glossary', { credentials: 'include' });
    const d = await r.json();
    setTerms(d.terms || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function del(id: string) {
    if (!confirm('Delete this term?')) return;
    setDeleting(id);
    await fetch(`/api/admin/glossary/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeleting(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Glossary</h1>
        <Link href="/admin/glossary/new" className={`${styles.btn} ${styles.btnPrimary}`}>+ New Term</Link>
      </div>
      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Term (EN)</th><th>Category</th><th>Letter</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {terms.map(term => (
                <tr key={term._id}>
                  <td>{term.translations?.en?.term || term.term || '—'}</td>
                  <td>{term.category || '—'}</td>
                  <td><code>{term.letter || '—'}</code></td>
                  <td><span className={`${styles.badge} ${term.isDraft ? styles.badgeYellow : styles.badgeGreen}`}>{term.isDraft ? 'Draft' : 'Published'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <Link href={`/admin/glossary/${term._id}`} className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSm}`}>Edit</Link>
                      <button onClick={() => del(term._id)} disabled={deleting === term._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deleting === term._id ? '…' : 'Delete'}</button>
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
