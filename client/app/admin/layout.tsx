'use client';

import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import styles from './layout.module.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const { user, loading, logout } = useAdminAuth();

  // Login page renders without the shell
  if (isLoginPage) return <>{children}</>;

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#888' }}>
        Loading…
      </div>
    );
  }

  if (!user) return null; // redirect handled by hook

  return (
    <div className={styles.shell}>
      <AdminSidebar user={user} onLogout={logout} />
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
