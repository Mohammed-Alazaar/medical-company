'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'subAdmin';
}

interface AuthState {
  user: AdminUser | null;
  loading: boolean;
  error: string | null;
}

export function useAdminAuth(): AuthState & { logout: () => void } {
  const [state, setState] = useState<AuthState>({ user: null, loading: true, error: null });
  const router = useRouter();
  const pathname = usePathname();

  const check = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setState({ user: data.user, loading: false, error: null });
      } else {
        setState({ user: null, loading: false, error: null });
        if (!pathname.endsWith('/login')) router.replace('/admin/login');
      }
    } catch {
      setState({ user: null, loading: false, error: 'Network error' });
      if (!pathname.endsWith('/login')) router.replace('/admin/login');
    }
  }, [pathname, router]);

  useEffect(() => { check(); }, [check]);

  const logout = useCallback(async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
    router.replace('/admin/login');
  }, [router]);

  return { ...state, logout };
}
