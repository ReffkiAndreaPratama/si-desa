import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Modal, { ConfirmModal } from '../components/Modal';
import toast from 'react-hot-toast';

const VillageSettings = () => {
  const [profile, setProfile] = useState({});
  const [orgStructure, setOrgStructure] = useState([]);
  const [activeTab, setActiveTab] = useState('profil');
  const [saving, setSaving] = useState(false);
  const [orgModal, setOrgModal] = useState({ open: false, mode: 'add', data: null });
  const [orgForm, setOrgForm] = useState({ name: '', position: '', order_no: 0 });
  const [deleteModal, setDeleteModal] = useState({ open: false, data: null });
  const [deleting, setDeleting] = useState(false);

  const fetchData = () => {
    api.get('/village/profile').then(res => setProfile(res.data.data || {})).catch(console.error);
    api.get('/village/org-structure').then(res => setOrgStructure(res.data.data)).catch(console.error);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/village/profile', profile);
      toast.success('Profil desa berhasil disimpan');
    } catch {
      toast.error('Gagal menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    if (!orgForm.name || !orgForm.position) return toast.error('Nama dan jabatan wajib diisi');
    try {
      if (orgModal.mode === 'add') {
        await api.post('/village/org-structure', orgForm);
        toast.success('Anggota berhasil ditambahkan');
      } else {
        await api.put(`/village/org-structure/${orgModal.data.id}`, orgForm);
        toast.success('Data berhasil diperbarui');
      }
      fetchData();
      setOrgModal({ open: false, mode: 'add', data: null });
    } catch {
      toast.error('Gagal menyimpan data');
    }
  };

  const handleDeleteOrg = async () => {
    setDeleting(true);
    try {
      await api.delete(`/village/org-structure/${deleteModal.data.id}`);
      toast.success('Data berhasil dihapus');
      setOrgStructure(prev => prev.filter(o => o.id !== deleteModal.data.id));
      setDeleteModal({ open: false, data: null });
    } catch {
      toast.error('Gagal menghapus data');
    } finally {
      setDeleting(false);
    }
  };

  const tabs = [
    { id: 'profil', label: 'Profil Desa', icon: '🏡' },
    { id: 'visi-misi', label: 'Visi & Misi', icon: '🎯' },
    { id: 'struktur', label: 'Struktur Org.', icon: '🏛️' },
  ];

  const InputField = ({ label, field, type = 'text', required, placeholder }) => (
    <div className="form-group">
      <label className="form-label">{label} {required && <span className="text-red-500">*</span>}</label>
      <input type={type} value={profile[field] || ''} onChange={e => setProfile({ ...profile, [field]: e.target.value })}
        className="input-field" required={required} placeholder={placeholder} />
    </div>
  );

  return (
    <div className="p-5 md:p-6 space-y-5 fade-in">
      <div>
        <h1 className="page-title">Pengaturan Desa</h1>
        <p className="page-subtitle">Kelola informasi dan profil desa</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Profil Tab */}
      {activeTab === 'profil' && (
        <form onSubmit={handleSaveProfile} className="card space-y-5">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs">1</span>
              Identitas Desa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="Nama Desa" field="village_name" required placeholder="Desa Maju Bersama" />
              <InputField label="Kecamatan" field="district" placeholder="Kecamatan Sejahtera" />
              <InputField label="Kabupaten/Kota" field="regency" placeholder="Kabupaten Makmur" />
              <InputField label="Provinsi" field="province" placeholder="Jawa Tengah" />
              <InputField label="Kode Pos" field="postal_code" placeholder="12345" />
              <InputField label="Luas Wilayah" field="area_size" placeholder="500 Ha" />
            </div>
          </div>

          <div className="divider" />

          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs">2</span>
              Kontak
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="Nomor Telepon" field="phone" placeholder="0812-3456-7890" />
              <InputField label="Email" field="email" type="email" placeholder="desa@example.com" />
              <InputField label="Website" field="website" placeholder="www.desa.go.id" />
              <div className="form-group md:col-span-2">
                <label className="form-label">Alamat Kantor</label>
                <textarea value={profile.address || ''} onChange={e => setProfile({ ...profile, address: e.target.value })}
                  className="input-field" rows={2} placeholder="Jl. Raya Desa No. 1" />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : '💾 Simpan Profil'}
            </button>
          </div>
        </form>
      )}

      {/* Visi Misi Tab */}
      {activeTab === 'visi-misi' && (
        <form onSubmit={handleSaveProfile} className="card space-y-5">
          <div className="form-group">
            <label className="form-label">Visi Desa</label>
            <textarea value={profile.vision || ''} onChange={e => setProfile({ ...profile, vision: e.target.value })}
              className="input-field" rows={3} placeholder="Terwujudnya Desa yang Mandiri, Sejahtera, dan Berbudaya" />
            <p className="form-hint">Pernyataan singkat tentang cita-cita desa</p>
          </div>

          <div className="form-group">
            <label className="form-label">Misi Desa</label>
            <textarea value={profile.mission || ''} onChange={e => setProfile({ ...profile, mission: e.target.value })}
              className="input-field" rows={6} placeholder="1. Meningkatkan kualitas pelayanan publik&#10;2. Mengembangkan potensi ekonomi desa&#10;3. ..." />
            <p className="form-hint">Tulis setiap poin misi di baris baru</p>
          </div>

          <div className="form-group">
            <label className="form-label">Sejarah Desa</label>
            <textarea value={profile.history || ''} onChange={e => setProfile({ ...profile, history: e.target.value })}
              className="input-field" rows={8} placeholder="Ceritakan sejarah berdirinya desa..." />
          </div>

          <div className="flex justify-end pt-2 border-t border-gray-100">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : '💾 Simpan'}
            </button>
          </div>
        </form>
      )}

      {/* Struktur Tab */}
      {activeTab === 'struktur' && (
        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Struktur Organisasi</h3>
              <p className="text-xs text-gray-400 mt-0.5">{orgStructure.length} anggota terdaftar</p>
            </div>
            <button onClick={() => {
              setOrgForm({ name: '', position: '', order_no: orgStructure.length + 1 });
              setOrgModal({ open: true, mode: 'add', data: null });
            }} className="btn-primary text-sm">
              + Tambah Anggota
            </button>
          </div>

          {orgStructure.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">👥</div>
              <p className="text-sm">Belum ada anggota. Klik "Tambah Anggota" untuk memulai.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {orgStructure.map((member, i) => (
                <div key={member.id}
                  className={`relative text-center p-4 rounded-2xl border group transition-all hover:shadow-md ${i === 0 ? 'border-primary-200 bg-primary-50' : 'border-gray-100 hover:border-gray-200'}`}>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-3 overflow-hidden shadow-sm">
                    {member.photo ? <img src={member.photo} alt={member.name} className="w-full h-full object-cover" /> : member.name?.charAt(0)}
                  </div>
                  <div className="font-semibold text-gray-900 text-sm">{member.name}</div>
                  <div className={`text-xs mt-1 font-medium ${i === 0 ? 'text-primary-600' : 'text-gray-500'}`}>{member.position}</div>

                  {/* Actions */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => {
                      setOrgForm({ name: member.name, position: member.position, order_no: member.order_no });
                      setOrgModal({ open: true, mode: 'edit', data: member });
                    }} className="w-6 h-6 bg-white rounded-lg shadow-sm flex items-center justify-center text-amber-600 hover:bg-amber-50 transition-colors border border-gray-100">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => setDeleteModal({ open: true, data: member })}
                      className="w-6 h-6 bg-white rounded-lg shadow-sm flex items-center justify-center text-red-600 hover:bg-red-50 transition-colors border border-gray-100">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Org Modal */}
      <Modal isOpen={orgModal.open} onClose={() => setOrgModal({ ...orgModal, open: false })}
        title={orgModal.mode === 'add' ? '➕ Tambah Anggota' : '✏️ Edit Anggota'} size="sm">
        <form onSubmit={handleOrgSubmit} className="space-y-4">
          <div className="form-group">
            <label className="form-label">Nama Lengkap <span className="text-red-500">*</span></label>
            <input type="text" value={orgForm.name} onChange={e => setOrgForm({ ...orgForm, name: e.target.value })}
              className="input-field" required placeholder="H. Suparman" />
          </div>
          <div className="form-group">
            <label className="form-label">Jabatan <span className="text-red-500">*</span></label>
            <input type="text" value={orgForm.position} onChange={e => setOrgForm({ ...orgForm, position: e.target.value })}
              className="input-field" required placeholder="Kepala Desa" />
          </div>
          <div className="form-group">
            <label className="form-label">Urutan Tampil</label>
            <input type="number" value={orgForm.order_no} onChange={e => setOrgForm({ ...orgForm, order_no: parseInt(e.target.value) || 0 })}
              className="input-field" min={0} />
            <p className="form-hint">Angka lebih kecil tampil lebih awal</p>
          </div>
          <div className="flex gap-3 pt-2 border-t border-gray-100">
            <button type="submit" className="btn-primary flex-1 justify-center">💾 Simpan</button>
            <button type="button" onClick={() => setOrgModal({ ...orgModal, open: false })} className="btn-secondary">Batal</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, data: null })}
        onConfirm={handleDeleteOrg}
        loading={deleting}
        title="Hapus Anggota"
        message={`Hapus "${deleteModal.data?.name}" dari struktur organisasi?`}
        confirmText="Ya, Hapus"
      />
    </div>
  );
};

export default VillageSettings;
