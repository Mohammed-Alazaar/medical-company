'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../admin.module.css';

interface Stats {
  products: number; articles: number; technicalRequests: number; warrantyRegs: number;
  contactMsgs: number; quotes: number; distributors: number; subscribers: number;
  testimonials: number; industries: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard', { credentials: 'include' })
      .then(r => r.json()).then(d => setStats(d)).finally(() => setLoading(false));
  }, []);

  const tiles = stats ? [
    { label: 'Products', num: stats.products, href: '/admin/products', color: '#0057a8' },
    { label: 'Articles', num: stats.articles, href: '/admin/articles', color: '#198754' },
    { label: 'Pending Tech Requests', num: stats.technicalRequests, href: '/admin/technical-requests', color: '#dc3545' },
    { label: 'Pending Warranty', num: stats.warrantyRegs, href: '/admin/warranty', color: '#fd7e14' },
    { label: 'Unread Contact Msgs', num: stats.contactMsgs, href: '/admin/contact-messages', color: '#6f42c1' },
    { label: 'New Quotes', num: stats.quotes, href: '/admin/quotes', color: '#0dcaf0' },
    { label: 'New Distributor Apps', num: stats.distributors, href: '/admin/distributor-applications', color: '#20c997' },
    { label: 'Newsletter Subscribers', num: stats.subscribers, href: '/admin/newsletter', color: '#6c757d' },
    { label: 'Testimonials', num: stats.testimonials, href: '/admin/testimonials', color: '#e83e8c' },
    { label: 'Industries', num: stats.industries, href: '/admin/industries', color: '#795548' },
  ] : [];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading stats…</div>
      ) : (
        <div className={styles.statsGrid}>
          {tiles.map(t => (
            <Link key={t.label} href={t.href} className={styles.statCard} style={{ textDecoration: 'none', display: 'block' }}>
              <h3>{t.label}</h3>
              <div className={styles.statNum} style={{ color: t.color }}>{t.num}</div>
            </Link>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
        {[
          { label: '+ New Product', href: '/admin/products/new' },
          { label: '+ New Article', href: '/admin/articles/new' },
          { label: '+ New Slide', href: '/admin/slideshow/new' },
          { label: '+ New Industry', href: '/admin/industries/new' },
          { label: '+ New FAQ', href: '/admin/faqs/new' },
          { label: '+ New Case Study', href: '/admin/case-studies/new' },
        ].map(a => (
          <Link key={a.href} href={a.href} className={`${styles.btn} ${styles.btnSecondary}`}>{a.label}</Link>
        ))}
      </div>
    </div>
  );
}
