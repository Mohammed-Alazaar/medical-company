'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function TechnicalRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [req, setReq] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`/api/admin/technical-requests/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => setReq(d.request)).finally(() => setLoading(false));
  }, [id]);

  async function action(endpoint: string) {
    setActing(true);
    const isDelete = endpoint === 'delete';
    const url = isDelete
      ? `/api/admin/technical-requests/${id}`
      : `/api/admin/technical-requests/${id}/${endpoint}`;
    const res = await fetch(url, { method: isDelete ? 'DELETE' : 'POST', credentials: 'include' });
    if (res.ok) {
      if (isDelete) { router.replace('/admin/technical-requests'); return; }
      setMsg('Done!');
      const r2 = await fetch(`/api/admin/technical-requests/${id}`, { credentials: 'include' });
      setReq((await r2.json()).request);
    }
    setActing(false);
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!req) return <div className={styles.page}><p>Not found.</p></div>;

  const fields = [
    ['Name', `${req.firstName} ${req.lastName}`],
    ['Email', req.email],
    ['Phone', req.telephone],
    ['Company', req.company],
    ['Country', req.country],
    ['Type', req.infoType],
    ['Serial No', req.serialNo],
    ['Note', req.note],
    ['Status', req.status],
    ['Submitted', new Date(req.dateSubmitted || req.createdAt).toLocaleString()],
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Technical Request</h1>
        <Link href="/admin/technical-requests" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {msg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{msg}</div>}
      <div className={styles.actionsBar}>
        {req.status !== 'done' && <button onClick={() => action('done')} disabled={acting} className={`${styles.btn} ${styles.btnSuccess}`}>Mark as Done</button>}
        <button onClick={() => action('spam')} disabled={acting} className={`${styles.btn} ${styles.btnSecondary}`}>Mark as Spam</button>
        <button onClick={() => { if (confirm('Delete?')) action('delete'); }} disabled={acting} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
      </div>
      <div className={styles.detailCard}>
        {fields.map(([label, val]) => val ? (
          <div key={label} className={styles.detailRow}>
            <span className={styles.detailLabel}>{label}</span>
            <span className={styles.detailValue}>{val}</span>
          </div>
        ) : null)}
      </div>
    </div>
  );
}
