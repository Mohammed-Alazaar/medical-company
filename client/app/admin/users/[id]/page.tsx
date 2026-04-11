'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('subAdmin');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    fetch(`/api/admin/users/${id}`, { credentials: 'include' })
      .then(r => r.json()).then(d => {
        const u = d.user;
        setUser(u);
        setName(u.name || '');
        setEmail(u.email || '');
        setPhone(u.phoneNumber || '');
        setRole(u.role || 'subAdmin');
      }).finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm('Delete this user?')) return;
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE', credentials: 'include' });
    router.replace('/admin/users');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PUT', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phoneNumber: phone, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSuccess('Saved!');
    } catch (err: any) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setChangingPw(true); setPwError(''); setPwSuccess('');
    try {
      const res = await fetch(`/api/admin/users/${id}/change-password`, {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setNewPassword(''); setPwSuccess('Password changed!');
    } catch (err: any) { setPwError(err.message); } finally { setChangingPw(false); }
  }

  if (loading) return <div className={styles.loading}>Loading…</div>;
  if (!user) return <div className={styles.page}><p>Not found.</p></div>;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit User: <code>{user.email}</code></h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link href="/admin/users" className={`${styles.btn} ${styles.btnSecondary}`}>← Back</Link>
          <button onClick={handleDelete} className={`${styles.btn} ${styles.btnDanger}`}>Delete</button>
        </div>
      </div>
      {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
      {success && <div className={`${styles.alert} ${styles.alertSuccess}`}>{success}</div>}
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Name</label><input value={name} onChange={e => setName(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
        </div>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} /></div>
          <div className={styles.formGroup}><label>Role</label><select value={role} onChange={e => setRole(e.target.value)}><option value="subAdmin">Sub Admin</option><option value="admin">Admin</option></select></div>
        </div>
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={saving}>{saving ? 'Saving…' : 'Save User'}</button>
      </form>

      <hr style={{ margin: '2rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
      <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Change Password</h2>
      {pwError && <div className={`${styles.alert} ${styles.alertError}`}>{pwError}</div>}
      {pwSuccess && <div className={`${styles.alert} ${styles.alertSuccess}`}>{pwSuccess}</div>}
      <form onSubmit={handleChangePassword} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>New Password *</label><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} /></div>
        </div>
        <button type="submit" className={`${styles.btn} ${styles.btnSecondary}`} disabled={changingPw}>{changingPw ? 'Changing…' : 'Change Password'}</button>
      </form>
    </div>
  );
}
