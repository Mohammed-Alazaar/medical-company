'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function QuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`/api/admin/quotes/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => setQuote(d.quote)).finally(() => setLoading(false));
  }, [id]);

  async function updateStatus(status: string) {
    setActing(true);
    await fetch(`/api/admin/quotes/${id}/status`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
    setMsg('Status updated!');
    const r = await fetch(`/api/admin/quotes/${id}`, { credentials: 'include' });
    setQuote((await r.json()).quote);
    setActing(false);
  }

  async function del() {
    if (!confirm('Delete this quote?')) return;
    await fetch(`/api/admin/quotes/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/quotes');
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!quote) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Quote Request</h1>
        <Link href="/admin/quotes" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {msg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{msg}</div>}
      <div className={styles.actionsBar}>
        <select value={quote.status} onChange={e => updateStatus(e.target.value)} disabled={acting} style={{ padding: '0.5rem 0.75rem', borderRadius: 8, border: '1px solid #cdd5df', fontSize: '0.875rem' }}>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
        <button onClick={del} disabled={acting} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
      </div>
      <div className={styles.detailCard}>
        {[['Company', quote.companyName], ['Contact', quote.contactName], ['Email', quote.email], ['Phone', quote.phone], ['Country', quote.country], ['Industry', quote.industry], ['Product Category', quote.productCategory], ['Product Model', quote.productModel], ['Quantity', quote.quantity], ['Message', quote.message], ['Status', quote.status], ['Date', quote.createdAt ? new Date(quote.createdAt).toLocaleString() : 'N/A']].map(([l, v]) =>
          v ? <div key={l} className={styles.detailRow}><span className={styles.detailLabel}>{l}</span><span className={styles.detailValue} style={{ whiteSpace: 'pre-wrap' }}>{v}</span></div> : null
        )}
      </div>
    </div>
  );
}
