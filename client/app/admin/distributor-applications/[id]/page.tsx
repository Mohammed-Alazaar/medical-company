'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function DistributorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`/api/admin/distributor-applications/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => setApp(d.application)).finally(() => setLoading(false));
  }, [id]);

  async function updateStatus(status: string) {
    setActing(true);
    await fetch(`/api/admin/distributor-applications/${id}/status`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    setMsg('Status updated!');
    const r = await fetch(`/api/admin/distributor-applications/${id}`, { credentials: 'include' });
    setApp((await r.json()).application);
    setActing(false);
  }

  async function del() {
    if (!confirm('Delete?')) return;
    await fetch(`/api/admin/distributor-applications/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/distributor-applications');
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!app) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Distributor Application</h1>
        <Link href="/admin/distributor-applications" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {msg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{msg}</div>}
      <div className={styles.actionsBar}>
        <select value={app.status} onChange={e => updateStatus(e.target.value)} disabled={acting} style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cdd5df', fontSize: '0.875rem' }}>
          <option value="new">New</option>
          <option value="under_review">Under Review</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
        <button onClick={del} disabled={acting} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
      </div>
      <div className={styles.detailCard}>
        {[['Company', app.companyName], ['Contact', app.contactName], ['Email', app.email], ['Phone', app.phone], ['Country', app.country], ['Website', app.website], ['Overview', app.companyOverview], ['Status', app.status], ['Date', new Date(app.createdAt).toLocaleString()]].map(([l, v]) =>
          v ? <div key={l} className={styles.detailRow}><span className={styles.detailLabel}>{l}</span><span className={styles.detailValue} style={{ whiteSpace: 'pre-wrap' }}>{v}</span></div> : null
        )}
      </div>
    </div>
  );
}
