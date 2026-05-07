import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/helpers';

const COLORS = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

const StatCard = ({ title, value, icon, color, to, change, sub }) => (
  <Link to={to || '#'} className="card hover:shadow-md transition-all duration-200 group">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl ${color} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      {change !== undefined && (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${change >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
        </span>
      )}
    </div>
    <div className="text-2xl font-bold text-gray-900 leading-none">{value?.toLocaleString() ?? '—'}</div>
    <div className="text-sm text-gray-500 mt-1">{title}</div>
    {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
  </Link>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2 text-xs">
        <p className="font-medium text-gray-700 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-semibold">{p.value?.toLocaleString()}</span></p>
        ))}
      </div>
    );
  }
  return null;
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentNews, setRecentNews] = useState([]);
  const [recentDocs, setRecentDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/citizens/stats'),
      api.get('/news/admin/all?limit=5'),
      api.get('/documents?limit=5'),
    ]).then(([s, n, d]) => {
      setStats(s.data.data);
      setRecentNews(n.data.data);
      setRecentDocs(d.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const genderData = stats ? [
    { name: 'Laki-laki', value: stats.male || 0 },
    { name: 'Perempuan', value: stats.female || 0 },
  ] : [];

  const ageData = stats?.byAge ? [
    { name: 'Anak\n(<15)', value: stats.byAge.anak || 0 },
    { name: 'Produktif\n(15-64)', value: stats.byAge.produktif || 0 },
    { name: 'Lansia\n(65+)', value: stats.byAge.lansia || 0 },
  ] : [];

  const religionData = stats?.byReligion?.map(r => ({ name: r.religion, value: r.total })) || [];
  const maritalData = stats?.byMarital?.map(m => ({ name: m.marital_status, value: m.total })) || [];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Selamat Pagi' : hour < 17 ? 'Selamat Siang' : 'Selamat Malam';

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-28 skeleton rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 skeleton rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1,2].map(i => <div key={i} className="h-64 skeleton rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 md:p-6 space-y-6 fade-in">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-blue-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="relative">
          <p className="text-primary-200 text-sm mb-1">{greeting},</p>
          <h1 className="text-xl md:text-2xl font-bold">{user?.full_name || 'Admin'} 👋</h1>
          <p className="text-primary-100 text-sm mt-1">Kelola data dan informasi desa dari sini.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Penduduk" value={stats?.total} icon="👥" color="bg-blue-50" to="/admin/penduduk" sub="Penduduk aktif" />
        <StatCard title="Laki-laki" value={stats?.male} icon="👨" color="bg-indigo-50" to="/admin/penduduk" />
        <StatCard title="Perempuan" value={stats?.female} icon="👩" color="bg-pink-50" to="/admin/penduduk" />
        <StatCard title="Usia Produktif" value={stats?.byAge?.produktif} icon="💼" color="bg-emerald-50" to="/admin/penduduk" sub="15–64 tahun" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Gender Pie */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-1 text-sm">Komposisi Jenis Kelamin</h3>
          <p className="text-xs text-gray-400 mb-4">Distribusi penduduk berdasarkan gender</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={genderData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value"
                paddingAngle={3}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}>
                {genderData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Age Bar */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-1 text-sm">Kelompok Usia</h3>
          <p className="text-xs text-gray-400 mb-4">Distribusi penduduk berdasarkan usia</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ageData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Jumlah" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      {(religionData.length > 0 || maritalData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {religionData.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">Agama</h3>
              <p className="text-xs text-gray-400 mb-4">Distribusi berdasarkan agama</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={religionData} layout="vertical" margin={{ top: 0, right: 20, left: 50, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={50} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Jumlah" fill="#10b981" radius={[0, 6, 6, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {maritalData.length > 0 && (
            <div className="card">
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">Status Perkawinan</h3>
              <p className="text-xs text-gray-400 mb-4">Distribusi berdasarkan status perkawinan</p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={maritalData} cx="50%" cy="50%" outerRadius={75} dataKey="value" paddingAngle={2}>
                    {maritalData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent News */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 text-sm">Berita Terbaru</h3>
            <Link to="/admin/berita" className="text-xs text-primary-600 hover:text-primary-700 font-medium">Lihat Semua →</Link>
          </div>
          <div className="space-y-2">
            {recentNews.length > 0 ? recentNews.map(item => (
              <div key={item.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center text-sm flex-shrink-0">📰</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.category} • {formatDate(item.created_at)}</p>
                </div>
                <span className={`badge text-xs flex-shrink-0 ${item.status === 'published' ? 'badge-green' : 'badge-yellow'}`}>
                  {item.status === 'published' ? 'Tayang' : 'Draft'}
                </span>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-400 text-sm">Belum ada berita</div>
            )}
          </div>
        </div>

        {/* Recent Documents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 text-sm">Surat Terbaru</h3>
            <Link to="/admin/surat" className="text-xs text-primary-600 hover:text-primary-700 font-medium">Lihat Semua →</Link>
          </div>
          <div className="space-y-2">
            {recentDocs.length > 0 ? recentDocs.map(doc => (
              <div key={doc.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center text-sm flex-shrink-0">📄</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.doc_type}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{doc.citizen_name} • {doc.doc_number}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-400 text-sm">Belum ada surat</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 text-sm mb-4">Aksi Cepat</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/admin/penduduk', icon: '👤', label: 'Tambah Penduduk', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-100' },
            { to: '/admin/berita', icon: '📝', label: 'Tulis Berita', color: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100' },
            { to: '/admin/surat', icon: '📄', label: 'Buat Surat', color: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-100' },
            { to: '/admin/profil-desa', icon: '⚙️', label: 'Pengaturan', color: 'bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-100' },
          ].map(action => (
            <Link key={action.to} to={action.to}
              className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border transition-all duration-150 ${action.color}`}>
              <span className="text-2xl">{action.icon}</span>
              <span className="text-xs font-semibold text-center leading-tight">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
