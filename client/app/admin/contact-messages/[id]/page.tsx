'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function ContactMessageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [msg, setMsg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch(`/api/admin/contact-messages/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => setMsg(d.message)).finally(() => setLoading(false));
  }, [id]);

  async function action(endpoint: string) {
    setActing(true);
    const isDelete = endpoint === 'delete';
    const url = isDelete ? `/api/admin/contact-messages/${id}` : `/api/admin/contact-messages/${id}/${endpoint}`;
    const res = await fetch(url, { method: isDelete ? 'DELETE' : 'POST', credentials: 'include' });
    if (res.ok) {
      if (isDelete) { router.replace('/admin/contact-messages'); return; }
      setNotice('Done!');
      const r2 = await fetch(`/api/admin/contact-messages/${id}`, { credentials: 'include' });
      setMsg((await r2.json()).message);
    }
    setActing(false);
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!msg) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Contact Message</h1>
        <Link href="/admin/contact-messages" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {notice && <div className={`${styles.alert} ${styles.alertSuccess}`}>{notice}</div>}
      <div className={styles.actionsBar}>
        {!msg.isDone && <button onClick={() => action('done')} disabled={acting} className={`${styles.btn} ${styles.btnSuccess}`}>Mark as Done</button>}
        <button onClick={() => action('spam')} disabled={acting} className={`${styles.btn} ${styles.btnSecondary}`}>Mark as Spam</button>
        <button onClick={() => { if (confirm('Delete?')) action('delete'); }} disabled={acting} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
      </div>
      <div className={styles.detailCard}>
        {[['Name', `${msg.firstName} ${msg.lastName}`], ['Email', msg.email], ['Subject', msg.subject], ['Message', msg.message], ['Status', msg.isDone ? 'Done' : 'Pending'], ['Date', msg.dateSubmitted ? new Date(msg.dateSubmitted).toLocaleString() : 'N/A']].map(([l, v]) =>
          <div key={l} className={styles.detailRow}><span className={styles.detailLabel}>{l}</span><span className={styles.detailValue} style={{ whiteSpace: 'pre-wrap' }}>{v}</span></div>
        )}
      </div>
    </div>
  );
}
