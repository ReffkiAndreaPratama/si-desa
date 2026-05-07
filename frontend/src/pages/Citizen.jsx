import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Table from '../components/Table';
import Modal, { ConfirmModal } from '../components/Modal';
import Pagination from '../components/Pagination';
import { formatDate, formatDateInput, calculateAge } from '../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  nik: '', name: '', gender: '', birth_place: '', birth_date: '',
  address: '', rt: '', rw: '', religion: 'Islam',
  marital_status: 'Belum Kawin', occupation: '', education: '',
  family_card_no: '', status: 'Aktif'
};

const RELIGIONS = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu'];
const MARITAL = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];
const EDUCATIONS = ['Tidak Sekolah', 'SD', 'SMP', 'SMA', 'D3', 'S1', 'S2', 'S3'];

const Field = ({ label, required, children, hint }) => (
  <div className="form-group">
    <label className="form-label">{label} {required && <span className="text-red-500">*</span>}</label>
    {children}
    {hint && <p className="form-hint">{hint}</p>}
  </div>
);

const CitizenForm = ({ form, setForm, onSubmit, loading, onClose }) => {
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Section: Identitas */}
      <div>
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs">1</span>
          Identitas Diri
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="NIK" required hint="16 digit Nomor Induk Kependudukan">
            <input type="text" value={form.nik} onChange={set('nik')} className="input-field"
              placeholder="3301010101010001" maxLength={16} required pattern="\d{16}" />
          </Field>
          <Field label="Nama Lengkap" required>
            <input type="text" value={form.name} onChange={set('name')} className="input-field"
              placeholder="Nama sesuai KTP" required />
          </Field>
          <Field label="Jenis Kelamin" required>
            <select value={form.gender} onChange={set('gender')} className="input-field" required>
              <option value="">-- Pilih --</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </Field>
          <Field label="Agama">
            <select value={form.religion} onChange={set('religion')} className="input-field">
              {RELIGIONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Tempat Lahir">
            <input type="text" value={form.birth_place} onChange={set('birth_place')} className="input-field" placeholder="Kota kelahiran" />
          </Field>
          <Field label="Tanggal Lahir">
            <input type="date" value={form.birth_date} onChange={set('birth_date')} className="input-field"
              max={new Date().toISOString().split('T')[0]} />
          </Field>
        </div>
      </div>

      {/* Section: Alamat */}
      <div>
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs">2</span>
          Alamat
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Alamat Lengkap">
              <textarea value={form.address} onChange={set('address')} className="input-field" rows={2} placeholder="Jl. Nama Jalan No. X" />
            </Field>
          </div>
          <Field label="RT" hint="Format: 001">
            <input type="text" value={form.rt} onChange={set('rt')} className="input-field" placeholder="001" maxLength={5} />
          </Field>
          <Field label="RW" hint="Format: 001">
            <input type="text" value={form.rw} onChange={set('rw')} className="input-field" placeholder="001" maxLength={5} />
          </Field>
        </div>
      </div>

      {/* Section: Data Lainnya */}
      <div>
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs">3</span>
          Data Lainnya
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Status Perkawinan">
            <select value={form.marital_status} onChange={set('marital_status')} className="input-field">
              {MARITAL.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Pekerjaan">
            <input type="text" value={form.occupation} onChange={set('occupation')} className="input-field" placeholder="Petani, PNS, dll." />
          </Field>
          <Field label="Pendidikan Terakhir">
            <select value={form.education} onChange={set('education')} className="input-field">
              <option value="">-- Pilih --</option>
              {EDUCATIONS.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </Field>
          <Field label="No. Kartu Keluarga">
            <input type="text" value={form.family_card_no} onChange={set('family_card_no')} className="input-field"
              placeholder="16 digit No. KK" maxLength={16} />
          </Field>
          <Field label="Status Penduduk">
            <select value={form.status} onChange={set('status')} className="input-field">
              <option value="Aktif">Aktif</option>
              <option value="Pindah">Pindah</option>
              <option value="Meninggal">Meninggal</option>
            </select>
          </Field>
        </div>
      </div>

      <div className="flex gap-3 pt-2 border-t border-gray-100">
        <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
          {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : '💾 Simpan Data'}
        </button>
        <button type="button" onClick={onClose} className="btn-secondary">Batal</button>
      </div>
    </form>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="flex gap-3 py-2.5 border-b border-gray-50 last:border-0">
    <span className="text-xs text-gray-500 w-36 flex-shrink-0 pt-0.5">{label}</span>
    <span className="text-sm font-medium text-gray-900 flex-1">{value || '—'}</span>
  </div>
);

const Citizen = () => {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState({ open: false, mode: 'add', data: null });
  const [viewModal, setViewModal] = useState({ open: false, data: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, data: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchCitizens = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.append('search', search);
      if (filterGender) params.append('gender', filterGender);
      if (filterStatus) params.append('status', filterStatus);
      const res = await api.get(`/citizens?${params}`);
      setCitizens(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Gagal memuat data penduduk');
    } finally {
      setLoading(false);
    }
  }, [page, search, filterGender, filterStatus]);

  useEffect(() => { fetchCitizens(); }, [fetchCitizens]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, mode: 'add', data: null }); };
  const openEdit = (row) => {
    setForm({ ...row, birth_date: formatDateInput(row.birth_date) });
    setModal({ open: true, mode: 'edit', data: row });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nik || !form.name || !form.gender) return toast.error('NIK, nama, dan jenis kelamin wajib diisi');
    if (form.nik.length !== 16) return toast.error('NIK harus 16 digit');
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        await api.post('/citizens', form);
        toast.success('Data penduduk berhasil ditambahkan');
      } else {
        await api.put(`/citizens/${modal.data.id}`, form);
        toast.success('Data penduduk berhasil diperbarui');
      }
      setModal({ open: false, mode: 'add', data: null });
      fetchCitizens();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/citizens/${deleteModal.data.id}`);
      toast.success('Data berhasil dihapus');
      setDeleteModal({ open: false, data: null });
      fetchCitizens();
    } catch {
      toast.error('Gagal menghapus data');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/citizens/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `data-penduduk-${new Date().toISOString().split('T')[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('Data berhasil diekspor');
    } catch {
      toast.error('Gagal mengekspor data');
    } finally {
      setExporting(false);
    }
  };

  const statusBadge = (v) => {
    const map = { Aktif: 'badge-green', Pindah: 'badge-yellow', Meninggal: 'badge-red' };
    return <span className={`badge ${map[v] || 'badge-gray'}`}>{v}</span>;
  };

  const columns = [
    {
      header: 'No', key: 'id', className: 'w-10',
      render: (_, __, i) => <span className="text-xs text-gray-400">{(page - 1) * 15 + i + 1}</span>
    },
    {
      header: 'NIK', key: 'nik',
      render: v => <span className="font-mono text-xs text-gray-600 tracking-wide">{v}</span>
    },
    {
      header: 'Nama & Info', key: 'name',
      render: (v, row) => (
        <div>
          <div className="font-semibold text-gray-900 text-sm">{v}</div>
          <div className="text-xs text-gray-400 mt-0.5">
            {row.gender} • {calculateAge(row.birth_date)} thn • {row.religion}
          </div>
        </div>
      )
    },
    {
      header: 'Alamat', key: 'address',
      render: (v, row) => (
        <div className="text-xs text-gray-600 max-w-xs">
          <div className="line-clamp-1">{v || '—'}</div>
          {(row.rt || row.rw) && <div className="text-gray-400 mt-0.5">RT {row.rt}/RW {row.rw}</div>}
        </div>
      )
    },
    { header: 'Status', key: 'status', render: statusBadge },
    {
      header: 'Aksi', key: 'id',
      render: (_, row) => (
        <div className="flex gap-1">
          <button onClick={() => setViewModal({ open: true, data: row })}
            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Detail">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
          <button onClick={() => openEdit(row)}
            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button onClick={() => setDeleteModal({ open: true, data: row })}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )
    },
  ];

  const hasFilters = search || filterGender || filterStatus;

  return (
    <div className="p-5 md:p-6 space-y-5 fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Penduduk</h1>
          <p className="page-subtitle">
            {pagination ? `${pagination.total.toLocaleString()} total penduduk terdaftar` : 'Kelola data kependudukan desa'}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} disabled={exporting} className="btn-secondary text-sm">
            {exporting
              ? <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            }
            Export CSV
          </button>
          <button onClick={openAdd} className="btn-primary text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Penduduk
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Cari nama, NIK, atau alamat..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-10" />
          </div>
          <select value={filterGender} onChange={e => { setFilterGender(e.target.value); setPage(1); }}
            className="input-field w-full sm:w-40">
            <option value="">Semua Gender</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
            className="input-field w-full sm:w-40">
            <option value="">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Pindah">Pindah</option>
            <option value="Meninggal">Meninggal</option>
          </select>
          {hasFilters && (
            <button onClick={() => { setSearch(''); setFilterGender(''); setFilterStatus(''); setPage(1); }}
              className="btn-ghost text-sm text-gray-500 whitespace-nowrap">
              ✕ Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <Table columns={columns} data={citizens} loading={loading}
          emptyMessage="Tidak ada data penduduk" emptyIcon="👥" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modal.open} onClose={() => setModal({ ...modal, open: false })}
        title={modal.mode === 'add' ? '➕ Tambah Data Penduduk' : '✏️ Edit Data Penduduk'} size="lg">
        <CitizenForm form={form} setForm={setForm} onSubmit={handleSubmit}
          loading={saving} onClose={() => setModal({ ...modal, open: false })} />
      </Modal>

      {/* View Modal */}
      <Modal isOpen={viewModal.open} onClose={() => setViewModal({ open: false, data: null })}
        title="Detail Penduduk" size="md">
        {viewModal.data && (
          <div>
            <div className="flex items-center gap-4 mb-5 p-4 bg-gray-50 rounded-2xl">
              <div className="w-14 h-14 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {viewModal.data.name?.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-gray-900">{viewModal.data.name}</div>
                <div className="text-sm text-gray-500 font-mono">{viewModal.data.nik}</div>
                <div className="mt-1">{statusBadge(viewModal.data.status)}</div>
              </div>
            </div>
            <div className="space-y-0">
              <DetailRow label="Jenis Kelamin" value={viewModal.data.gender} />
              <DetailRow label="Tempat/Tgl Lahir" value={`${viewModal.data.birth_place || '—'}, ${formatDate(viewModal.data.birth_date)}`} />
              <DetailRow label="Umur" value={`${calculateAge(viewModal.data.birth_date)} tahun`} />
              <DetailRow label="Agama" value={viewModal.data.religion} />
              <DetailRow label="Status Perkawinan" value={viewModal.data.marital_status} />
              <DetailRow label="Pekerjaan" value={viewModal.data.occupation} />
              <DetailRow label="Pendidikan" value={viewModal.data.education} />
              <DetailRow label="Alamat" value={viewModal.data.address} />
              <DetailRow label="RT/RW" value={`${viewModal.data.rt || '—'}/${viewModal.data.rw || '—'}`} />
              <DetailRow label="No. KK" value={viewModal.data.family_card_no} />
            </div>
            <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
              <button onClick={() => { setViewModal({ open: false, data: null }); openEdit(viewModal.data); }}
                className="btn-secondary flex-1 justify-center text-sm">✏️ Edit Data</button>
              <button onClick={() => { setViewModal({ open: false, data: null }); setDeleteModal({ open: true, data: viewModal.data }); }}
                className="btn-danger text-sm">🗑️</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, data: null })}
        onConfirm={handleDelete}
        loading={deleting}
        title="Hapus Data Penduduk"
        message={`Apakah Anda yakin ingin menghapus data "${deleteModal.data?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
};

export default Citizen;
