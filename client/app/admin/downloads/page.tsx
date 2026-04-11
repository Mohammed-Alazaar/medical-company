'use client';

import { useState, useEffect } from 'react';
import styles from '../admin.module.css';

export default function DownloadsPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const [newCatKey, setNewCatKey] = useState('');
  const [addingCat, setAddingCat] = useState(false);
  const [uploadingTo, setUploadingTo] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<Record<string, File | null>>({});
  const [uploadLang, setUploadLang] = useState<Record<string, string>>({});
  const [deletingFile, setDeletingFile] = useState<string | null>(null);
  const [deletingCat, setDeletingCat] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin/downloads', { credentials: 'include' });
    const d = await r.json();
    setCategories(d.categories || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    setAddingCat(true);
    await fetch('/api/admin/downloads/categories', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryName: newCatName, categoryKey: newCatKey }),
    });
    setNewCatName(''); setNewCatKey('');
    setAddingCat(false);
    load();
  }

  async function deleteCat(id: string) {
    if (!confirm('Delete this category and all its files?')) return;
    setDeletingCat(id);
    await fetch(`/api/admin/downloads/categories/${id}`, { method: 'DELETE', credentials: 'include' });
    setDeletingCat(null);
    load();
  }

  async function uploadFileToCat(catId: string) {
    const file = uploadFile[catId];
    if (!file) return;
    setUploadingTo(catId);
    const fd = new FormData();
    fd.append('catalogFile', file);
    fd.append('language', uploadLang[catId] || 'EN');
    await fetch(`/api/admin/downloads/categories/${catId}/files`, { method: 'POST', body: fd, credentials: 'include' });
    setUploadFile(p => ({ ...p, [catId]: null }));
    setMsg('File uploaded!');
    setUploadingTo(null);
    load();
  }

  async function deleteFile(catId: string, fileId: string) {
    if (!confirm('Delete this file?')) return;
    setDeletingFile(fileId);
    await fetch(`/api/admin/downloads/categories/${catId}/files/${fileId}`, { method: 'DELETE', credentials: 'include' });
    setDeletingFile(null);
    load();
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Downloads / Catalogs</h1>
      </div>
      {msg && <div className={`${styles.alert} ${styles.alertSuccess}`}>{msg}</div>}

      <form onSubmit={addCategory} className={styles.form} style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Add Category</h2>
        <div className={styles.formRow}>
          <div className={styles.formGroup}><label>Category Name *</label><input value={newCatName} onChange={e => setNewCatName(e.target.value)} required placeholder="e.g. Product Catalogs" /></div>
          <div className={styles.formGroup}><label>Category Key *</label><input value={newCatKey} onChange={e => setNewCatKey(e.target.value)} required placeholder="e.g. product-catalogs" /></div>
          <div className={styles.formGroup} style={{ justifyContent: 'flex-end', display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={addingCat}>{addingCat ? 'Adding…' : 'Add Category'}</button>
          </div>
        </div>
      </form>

      {loading ? <div className={styles.loading}>Loading…</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {categories.map(cat => (
            <div key={cat._id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <strong>{cat.categoryName}</strong>
                  <code style={{ marginLeft: '0.75rem', fontSize: '0.78rem', color: '#777' }}>{cat.categoryKey}</code>
                </div>
                <button onClick={() => deleteCat(cat._id)} disabled={deletingCat === cat._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deletingCat === cat._id ? '…' : 'Delete Category'}</button>
              </div>

              <div className={styles.tableWrap} style={{ marginBottom: '1rem' }}>
                <table className={styles.table}>
                  <thead><tr><th>File Name</th><th>Language</th><th>Size</th><th>Uploaded</th><th>Actions</th></tr></thead>
                  <tbody>
                    {cat.files?.length ? cat.files.map((f: any) => (
                      <tr key={f._id}>
                        <td><a href={f.filePath} target="_blank" rel="noreferrer" style={{ color: '#0057a8' }}>{f.fileName}</a></td>
                        <td>{f.language || '—'}</td>
                        <td>{f.fileSize || '—'}</td>
                        <td style={{ fontSize: '0.8rem', color: '#777' }}>{f.uploadedAt ? new Date(f.uploadedAt).toLocaleDateString() : '—'}</td>
                        <td><button onClick={() => deleteFile(cat._id, f._id)} disabled={deletingFile === f._id} className={`${styles.btn} ${styles.btnDanger} ${styles.btnSm}`}>{deletingFile === f._id ? '…' : 'Delete'}</button></td>
                      </tr>
                    )) : <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999', padding: '1rem' }}>No files yet</td></tr>}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
                <div className={styles.formGroup} style={{ margin: 0 }}>
                  <label style={{ fontSize: '0.8rem' }}>Upload File</label>
                  <input type="file" onChange={e => setUploadFile(p => ({ ...p, [cat._id]: e.target.files?.[0] || null }))} />
                </div>
                <div className={styles.formGroup} style={{ margin: 0 }}>
                  <label style={{ fontSize: '0.8rem' }}>Language</label>
                  <select value={uploadLang[cat._id] || 'EN'} onChange={e => setUploadLang(p => ({ ...p, [cat._id]: e.target.value }))} style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cdd5df' }}>
                    {['EN', 'ES', 'DE', 'TR', 'FR'].map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <button onClick={() => uploadFileToCat(cat._id)} disabled={!uploadFile[cat._id] || uploadingTo === cat._id} className={`${styles.btn} ${styles.btnSuccess} ${styles.btnSm}`}>{uploadingTo === cat._id ? 'Uploading…' : 'Upload'}</button>
              </div>
            </div>
          ))}
          {!categories.length && <p style={{ color: '#999', textAlign: 'center' }}>No categories yet. Add one above.</p>}
        </div>
      )}
    </div>
  );
}
