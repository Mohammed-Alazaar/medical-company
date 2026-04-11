'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function NewUserPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('subAdmin');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phoneNumber: phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      router.replace(`/admin/users/${data.user._id}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>New User</h1>
        <Link href="/admin/users" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Name *</label><input value={name} onChange={e => setName(e.target.value)} required /></div>
          <div className={styles.formGroup}><label>Email *</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Role</label><select value={role} onChange={e => setRole(e.target.value)}><option value="subAdmin">Sub Admin</option><option value="admin">Admin</option></select></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Password *</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} /></div>
        </div>
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Creating…' : 'Create User'}</button>
      </form>
    </div>
  );
}
