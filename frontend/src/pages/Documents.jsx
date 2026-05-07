import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const DOC_TYPES = [
  'Surat Keterangan',
  'Surat Domisili',
  'Surat Keterangan Tidak Mampu',
  'Surat Pengantar',
  'Surat Keterangan Usaha',
];

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ citizen_id: '', doc_type: 'Surat Keterangan', purpose: '' });
  const [citizenSearch, setCitizenSearch] = useState('');
  const [citizenResults, setCitizenResults] = useState([]);
  const [selectedCitizen, setSelectedCitizen] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents');
      setDocuments(res.data.data);
    } catch {
      toast.error('Gagal memuat data surat');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDocuments(); }, [fetchDocuments]);

  useEffect(() => {
    if (!citizenSearch || citizenSearch.length < 2) { setCitizenResults([]); return; }
    const t = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await api.get(`/citizens?search=${encodeURIComponent(citizenSearch)}&limit=6`);
        setCitizenResults(res.data.data);
      } catch {} finally {
        setSearchLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [citizenSearch]);

  const selectCitizen = (c) => {
    setSelectedCitizen(c);
    setForm(f => ({ ...f, citizen_id: c.id }));
    setCitizenSearch(c.name);
    setCitizenResults([]);
  };

  const openModal = () => {
    setForm({ citizen_id: '', doc_type: 'Surat Keterangan', purpose: '' });
    setSelectedCitizen(null);
    setCitizenSearch('');
    setCitizenResults([]);
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.citizen_id) return toast.error('Pilih penduduk terlebih dahulu');
    setSaving(true);
    try {
      const res = await api.post('/documents', form);
      toast.success(`✅ Surat berhasil dibuat! No: ${res.data.doc_number}`);
      setModal(false);
      fetchDocuments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal membuat surat');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPDF = async (id, docType) => {
    setGeneratingPdf(id);
    try {
      const res = await api.get(`/documents/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docType.replace(/\s+/g, '-')}-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('PDF berhasil diunduh');
    } catch {
      toast.error('Gagal mengunduh PDF');
    } finally {
      setGeneratingPdf(null);
    }
  };

  const columns = [
    {
      header: 'No. Surat', key: 'doc_number',
      render: v => <span className="font-mono text-xs font-semibold text-gray-700 bg-gray-50 px-2 py-1 rounded-lg">{v}</span>
    },
    {
      header: 'Jenis Surat', key: 'doc_type',
      render: v => (
        <div className="flex items-center gap-2">
          <span className="text-base">📄</span>
          <span className="text-sm font-medium text-gray-900">{v}</span>
        </div>
      )
    },
    {
      header: 'Nama Penduduk', key: 'citizen_name',
      render: (v, row) => (
        <div>
          <div className="font-medium text-sm text-gray-900">{v}</div>
          <div className="text-xs text-gray-400 font-mono mt-0.5">{row.nik}</div>
        </div>
      )
    },
    {
      header: 'Tanggal', key: 'issued_date',
      render: v => <span className="text-sm text-gray-600">{formatDate(v)}</span>
    },
    {
      header: 'Dibuat Oleh', key: 'issued_by_name',
      render: v => <span className="text-sm text-gray-500">{v || '—'}</span>
    },
    {
      header: 'Unduh', key: 'id',
      render: (id, row) => (
        <button
          onClick={() => handleDownloadPDF(id, row.doc_type)}
          disabled={generatingPdf === id}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 border border-red-100"
        >
          {generatingPdf === id
            ? <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            : <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
          }
          PDF
        </button>
      )
    },
  ];

  return (
    <div className="p-5 md:p-6 space-y-5 fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Surat Menyurat</h1>
          <p className="page-subtitle">Buat dan kelola surat keterangan penduduk</p>
        </div>
        <button onClick={openModal} className="btn-primary text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Buat Surat
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
        <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center text-base flex-shrink-0">💡</div>
        <div>
          <p className="text-sm font-medium text-blue-800">Cara Membuat Surat</p>
          <p className="text-xs text-blue-600 mt-0.5">Pilih jenis surat, cari nama penduduk, isi keperluan, lalu klik "Buat Surat". Surat akan otomatis terisi data dari database dan dapat diunduh sebagai PDF.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {DOC_TYPES.slice(0, 4).map(type => {
          const count = documents.filter(d => d.doc_type === type).length;
          return (
            <div key={type} className="card p-4">
              <div className="text-xl font-bold text-gray-900">{count}</div>
              <div className="text-xs text-gray-500 mt-1 line-clamp-2">{type}</div>
            </div>
          );
        })}
      </div>

      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={documents} loading={loading}
          emptyMessage="Belum ada surat yang dibuat" emptyIcon="📄" />
      </div>

      {/* Create Modal */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title="📄 Buat Surat Keterangan" size="md">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="form-group">
            <label className="form-label">Jenis Surat <span className="text-red-500">*</span></label>
            <select value={form.doc_type} onChange={e => setForm({ ...form, doc_type: e.target.value })} className="input-field">
              {DOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Nama Penduduk <span className="text-red-500">*</span></label>
            <div className="relative">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={citizenSearch}
                onChange={e => { setCitizenSearch(e.target.value); setSelectedCitizen(null); setForm(f => ({ ...f, citizen_id: '' })); }}
                className="input-field pl-10"
                placeholder="Ketik nama atau NIK untuk mencari..."
              />
              {searchLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            {/* Search Results */}
            {citizenResults.length > 0 && (
              <div className="mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10">
                {citizenResults.map(c => (
                  <button key={c.id} type="button" onClick={() => selectCitizen(c)}
                    className="w-full text-left px-4 py-3 hover:bg-primary-50 border-b border-gray-50 last:border-0 transition-colors">
                    <div className="font-medium text-sm text-gray-900">{c.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5 font-mono">{c.nik} • {c.address}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Selected Citizen */}
            {selectedCitizen && (
              <div className="mt-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {selectedCitizen.name?.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-emerald-800">{selectedCitizen.name}</div>
                  <div className="text-xs text-emerald-600">NIK: {selectedCitizen.nik}</div>
                </div>
                <svg className="w-4 h-4 text-emerald-500 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Keperluan Surat</label>
            <textarea value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })}
              className="input-field" rows={3}
              placeholder="Contoh: Untuk keperluan melamar pekerjaan di PT. ABC" />
          </div>

          {/* Preview info */}
          {selectedCitizen && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs font-semibold text-gray-600 mb-2">Preview Surat:</p>
              <p className="text-xs text-gray-500">
                <span className="font-medium">{form.doc_type}</span> untuk <span className="font-medium">{selectedCitizen.name}</span>
                {form.purpose && <> — {form.purpose}</>}
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving || !form.citizen_id} className="btn-primary flex-1 justify-center">
              {saving
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Membuat...</>
                : '📄 Buat Surat'
              }
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Batal</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Documents;
