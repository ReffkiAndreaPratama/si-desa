import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import Modal, { ConfirmModal } from '../components/Modal';
import Pagination from '../components/Pagination';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY_FORM = { title: '', content: '', excerpt: '', category: 'Berita', status: 'published' };
const CATEGORIES = ['Berita', 'Pengumuman', 'Kegiatan', 'Informasi'];

const AdminNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: false, mode: 'add', data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, data: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.append('search', search);
      if (filterCat) params.append('category', filterCat);
      const res = await api.get(`/news/admin/all?${params}`);
      setNews(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Gagal memuat berita');
    } finally {
      setLoading(false);
    }
  }, [page, search, filterCat]);

  useEffect(() => { fetchNews(); }, [fetchNews]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview(null);
    setModal({ open: true, mode: 'add', data: null });
  };

  const openEdit = async (row) => {
    try {
      const res = await api.get(`/news/${row.id}`);
      const d = res.data.data;
      setForm({ title: d.title, content: d.content, excerpt: d.excerpt || '', category: d.category, status: d.status });
      setImagePreview(d.image || null);
      setImageFile(null);
      setModal({ open: true, mode: 'edit', data: row });
    } catch {
      toast.error('Gagal memuat data berita');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Ukuran gambar maksimal 5MB'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Judul wajib diisi');
    if (!form.content.trim()) return toast.error('Konten wajib diisi');
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (modal.mode === 'add') {
        await api.post('/news', fd, cfg);
        toast.success('Berita berhasil ditambahkan');
      } else {
        await api.put(`/news/${modal.data.id}`, fd, cfg);
        toast.success('Berita berhasil diperbarui');
      }
      setModal({ open: false, mode: 'add', data: null });
      fetchNews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan berita');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/news/${deleteModal.data.id}`);
      toast.success('Berita berhasil dihapus');
      setDeleteModal({ open: false, data: null });
      fetchNews();
    } catch {
      toast.error('Gagal menghapus berita');
    } finally {
      setDeleting(false);
    }
  };

  const catBadge = (cat) => {
    const map = { Berita: 'badge-blue', Pengumuman: 'badge-yellow', Kegiatan: 'badge-green', Informasi: 'badge-purple' };
    return <span className={`badge ${map[cat] || 'badge-gray'}`}>{cat}</span>;
  };

  const columns = [
    {
      header: 'Berita', key: 'title',
      render: (v, row) => (
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
            {row.image
              ? <img src={row.image} alt={v} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-xl">📰</div>
            }
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-gray-900 text-sm line-clamp-1">{v}</div>
            <div className="text-xs text-gray-400 mt-0.5">{row.author_name} • {formatDate(row.created_at)}</div>
          </div>
        </div>
      )
    },
    { header: 'Kategori', key: 'category', render: catBadge },
    {
      header: 'Status', key: 'status',
      render: v => <span className={`badge ${v === 'published' ? 'badge-green' : 'badge-yellow'}`}>
        {v === 'published' ? '● Tayang' : '○ Draft'}
      </span>
    },
    {
      header: 'Aksi', key: 'id',
      render: (_, row) => (
        <div className="flex gap-1">
          <button onClick={() => openEdit(row)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button onClick={() => setDeleteModal({ open: true, data: row })} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )
    },
  ];

  return (
    <div className="p-5 md:p-6 space-y-5 fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Berita & Pengumuman</h1>
          <p className="page-subtitle">Kelola konten berita dan informasi desa</p>
        </div>
        <button onClick={openAdd} className="btn-primary text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tulis Berita
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Cari judul berita..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-10" />
          </div>
          <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }}
            className="input-field w-full sm:w-44">
            <option value="">Semua Kategori</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {(search || filterCat) && (
            <button onClick={() => { setSearch(''); setFilterCat(''); setPage(1); }} className="btn-ghost text-sm text-gray-500">✕ Reset</button>
          )}
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={news} loading={loading} emptyMessage="Belum ada berita" emptyIcon="📰" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Form Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ ...modal, open: false })}
        title={modal.mode === 'add' ? '✍️ Tulis Berita Baru' : '✏️ Edit Berita'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Judul Berita <span className="text-red-500">*</span></label>
            <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="input-field" placeholder="Masukkan judul berita yang menarik" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Kategori</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-field">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status Publikasi</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="input-field">
                <option value="published">● Tayang Sekarang</option>
                <option value="draft">○ Simpan sebagai Draft</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Konten Berita <span className="text-red-500">*</span></label>
            <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
              className="input-field" rows={10} placeholder="Tulis isi berita di sini..." required />
            <p className="form-hint">{form.content.length} karakter</p>
          </div>

          <div className="form-group">
            <label className="form-label">Ringkasan</label>
            <textarea value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })}
              className="input-field" rows={2} placeholder="Ringkasan singkat (opsional, otomatis dari konten jika kosong)" />
          </div>

          <div className="form-group">
            <label className="form-label">Gambar Sampul</label>
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 hover:border-primary-300 transition-colors">
              {imagePreview ? (
                <div className="relative">
                  <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                  <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); }}
                    className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full text-sm flex items-center justify-center hover:bg-red-600 transition-colors">
                    ×
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center gap-2 cursor-pointer py-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">🖼️</div>
                  <div className="text-sm text-gray-500">Klik untuk upload gambar</div>
                  <div className="text-xs text-gray-400">PNG, JPG, WEBP • Maks. 5MB</div>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : '📤 Publikasikan'}
            </button>
            <button type="button" onClick={() => setModal({ ...modal, open: false })} className="btn-secondary">Batal</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, data: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Berita"
        message={`Hapus berita "${deleteModal.data?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
};

export default AdminNews;
