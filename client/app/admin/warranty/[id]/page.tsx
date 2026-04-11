'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function WarrantyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [reg, setReg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`/api/admin/warranty/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => setReg(d.registration)).finally(() => setLoading(false));
  }, [id]);

  async function action(endpoint: string) {
    setActing(true);
    const isDelete = endpoint === 'delete';
    const url = isDelete ? `/api/admin/warranty/${id}` : `/api/admin/warranty/${id}/${endpoint}`;
    const res = await fetch(url, { method: isDelete ? 'DELETE' : 'POST', credentials: 'include' });
    if (res.ok) {
      if (isDelete) { router.replace('/admin/warranty'); return; }
      setMsg('Done!');
      const r2 = await fetch(`/api/admin/warranty/${id}`, { credentials: 'include' });
      setReg((await r2.json()).registration);
    }
    setActing(false);
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!reg) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Warranty Registration</h1>
        <Link href="/admin/warranty" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {msg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{msg}</div>}
      <div className={styles.actionsBar}>
        {reg.status !== 'done' && <button onClick={() => action('done')} disabled={acting} className={`${styles.btn} ${styles.btnSuccess}`}>Mark as Done</button>}
        <button onClick={() => action('spam')} disabled={acting} className={`${styles.btn} ${styles.btnSecondary}`}>Mark as Spam</button>
        <button onClick={() => { if (confirm('Delete?')) action('delete'); }} disabled={acting} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
      </div>
      <div className={styles.detailCard}>
        {[['Name', reg.name], ['Email', reg.email], ['Serial No', reg.serialNo], ['Status', reg.status], ['Purchase Date', reg.datePurchased ? new Date(reg.datePurchased).toLocaleDateString() : ''], ['Message', reg.message], ['Submitted', reg.createdAt ? new Date(reg.createdAt).toLocaleString() : 'N/A']].map(([l, v]) =>
          v ? <div key={l} className={styles.detailRow}><span className={styles.detailLabel}>{l}</span><span className={styles.detailValue}>{v}</span></div> : null
        )}
      </div>
    </div>
  );
}
