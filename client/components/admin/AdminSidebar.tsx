'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { AdminUser } from '@/hooks/useAdminAuth';
import styles from './AdminSidebar.module.css';

interface Props {
  user: AdminUser;
  onLogout: () => void;
}

const NAV = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: '🏠' },
  { label: 'Products', href: '/admin/products', icon: '📦' },
  { label: 'Product Categories', href: '/admin/product-categories', icon: '🗂️' },
  { label: 'Slideshow', href: '/admin/slideshow', icon: '🖼️' },
  { label: 'Articles', href: '/admin/articles', icon: '📰' },
  { label: 'Industries', href: '/admin/industries', icon: '🏭' },
  { label: 'Case Studies', href: '/admin/case-studies', icon: '📋' },
  { label: 'Testimonials', href: '/admin/testimonials', icon: '💬' },
  { label: '─', href: '', icon: '' },
  { label: 'Quotes', href: '/admin/quotes', icon: '💰' },
  { label: 'Distributor Apps', href: '/admin/distributor-applications', icon: '🤝' },
  { label: 'Technical Requests', href: '/admin/technical-requests', icon: '🔧' },
  { label: 'Warranty', href: '/admin/warranty', icon: '🛡️' },
  { label: 'Contact Messages', href: '/admin/contact-messages', icon: '✉️' },
  { label: '─', href: '', icon: '' },
  { label: 'FAQs', href: '/admin/faqs', icon: '❓' },
  { label: 'Glossary', href: '/admin/glossary', icon: '📖' },
  { label: 'Downloads', href: '/admin/downloads', icon: '⬇️' },
  { label: 'Newsletter', href: '/admin/newsletter', icon: '📧' },
  { label: 'Users', href: '/admin/users', icon: '👥', adminOnly: true },
];

export default function AdminSidebar({ user, onLogout }: Props) {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoText}>DragLab</span>
        <small className={styles.logoSub}>Admin</small>
      </div>

      <nav className={styles.nav}>
        {NAV.map((item, i) => {
          if (item.label === '─') return <hr key={i} className={styles.divider} />;
          if (item.adminOnly && user.role !== 'admin') return null;
          const active = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
            >
              <span className={styles.icon}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <span className={styles.userName}>{user.name}</span>
          <span className={styles.userRole}>{user.role}</span>
        </div>
        <button onClick={onLogout} className={styles.logoutBtn}>Logout</button>
      </div>
    </aside>
  );
}
