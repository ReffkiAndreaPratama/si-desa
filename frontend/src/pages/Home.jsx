import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';

const StatCard = ({ icon, label, value, color, delay = 0 }) => (
  <div className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-all duration-300`}
    style={{ animationDelay: `${delay}ms` }}>
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${color}`}>{icon}</div>
    <div>
      <div className="text-2xl font-bold text-gray-900 leading-none">{value?.toLocaleString() ?? '—'}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  </div>
);

const NewsCard = ({ item }) => (
  <Link to={`/berita/${item.slug}`}
    className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col">
    <div className="relative overflow-hidden h-44">
      {item.image ? (
        <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-primary-100 via-primary-50 to-blue-50 flex items-center justify-center">
          <span className="text-5xl opacity-40">📰</span>
        </div>
      )}
      <div className="absolute top-3 left-3">
        <span className="badge-blue text-xs">{item.category}</span>
      </div>
    </div>
    <div className="p-4 flex flex-col flex-1">
      <h3 className="font-semibold text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors leading-snug">{item.title}</h3>
      <p className="text-xs text-gray-500 line-clamp-2 flex-1">{item.excerpt}</p>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
        <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
        <span className="text-xs text-primary-600 font-medium group-hover:underline">Baca →</span>
      </div>
    </div>
  </Link>
);

const ServiceCard = ({ icon, title, desc, to }) => (
  <Link to={to}
    className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-primary-200 hover:-translate-y-0.5 transition-all duration-200 text-center group">
    <div className="text-3xl mb-3">{icon}</div>
    <div className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 transition-colors">{title}</div>
    <div className="text-xs text-gray-500 mt-1 leading-relaxed">{desc}</div>
  </Link>
);

const Home = () => {
  const [profile, setProfile] = useState(null);
  const [news, setNews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/village/profile'),
      api.get('/news?limit=3'),
      api.get('/citizens/stats'),
    ]).then(([p, n, s]) => {
      setProfile(p.data.data);
      setNews(n.data.data);
      setStats(s.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-blue-700 text-white overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/3 rounded-full" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Portal Resmi Desa
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-5 leading-tight">
            Selamat Datang di<br />
            <span className="text-yellow-300 drop-shadow-sm">{profile?.village_name || 'Desa Maju Bersama'}</span>
          </h1>
          <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto leading-relaxed">
            {profile?.vision || 'Melayani masyarakat dengan sepenuh hati untuk desa yang maju, mandiri, dan sejahtera.'}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/layanan"
              className="bg-white text-primary-700 font-semibold px-7 py-3 rounded-2xl hover:bg-primary-50 transition-colors shadow-lg hover:shadow-xl">
              Lihat Layanan
            </Link>
            <Link to="/profil"
              className="border-2 border-white/40 text-white font-semibold px-7 py-3 rounded-2xl hover:bg-white/10 transition-colors backdrop-blur-sm">
              Profil Desa
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="max-w-6xl mx-auto px-4 -mt-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <StatCard icon="👥" label="Total Penduduk" value={stats.total} color="bg-blue-50" delay={0} />
            <StatCard icon="👨" label="Laki-laki" value={stats.male} color="bg-indigo-50" delay={50} />
            <StatCard icon="👩" label="Perempuan" value={stats.female} color="bg-pink-50" delay={100} />
            <StatCard icon="🏠" label="Est. KK" value={Math.round((stats.total || 0) / 4)} color="bg-emerald-50" delay={150} />
          </div>
        </section>
      )}

      {/* Services */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Layanan Desa</h2>
          <p className="text-gray-500 mt-2 text-sm">Akses layanan administrasi desa dengan mudah dan cepat</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <ServiceCard icon="📄" title="Surat Keterangan" desc="Keterangan domisili & kependudukan" to="/layanan" />
          <ServiceCard icon="👨‍👩‍👧" title="Kartu Keluarga" desc="Pembuatan & perubahan KK" to="/layanan" />
          <ServiceCard icon="🏠" title="Surat Domisili" desc="Keterangan tempat tinggal" to="/layanan" />
          <ServiceCard icon="🛡️" title="Surat Tidak Mampu" desc="Untuk keperluan sosial" to="/layanan" />
        </div>
        <div className="text-center mt-6">
          <Link to="/layanan" className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm">
            Lihat semua layanan
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>

      {/* News */}
      <section className="bg-gray-50/80 py-14">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Berita Terbaru</h2>
              <p className="text-gray-500 mt-2 text-sm">Informasi dan kegiatan terkini desa</p>
            </div>
            <Link to="/berita" className="hidden sm:flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium text-sm">
              Semua Berita
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  <div className="h-44 skeleton" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 skeleton w-3/4" />
                    <div className="h-3 skeleton w-full" />
                    <div className="h-3 skeleton w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {news.map(item => <NewsCard key={item.id} item={item} />)}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-sm">Belum ada berita</p>
            </div>
          )}

          <div className="text-center mt-6 sm:hidden">
            <Link to="/berita" className="btn-secondary text-sm">Lihat Semua Berita</Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="bg-gradient-to-r from-primary-600 to-blue-700 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/10 rounded-full" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full" />
          </div>
          <div className="relative text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Butuh Bantuan?</h2>
            <p className="text-primary-100 mb-7 text-sm md:text-base max-w-lg mx-auto">
              Kunjungi kantor desa kami atau hubungi kami untuk informasi dan pelayanan lebih lanjut.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              {profile?.phone && (
                <a href={`tel:${profile.phone}`}
                  className="bg-white text-primary-700 font-semibold px-6 py-2.5 rounded-xl hover:bg-primary-50 transition-colors text-sm shadow-md">
                  📞 {profile.phone}
                </a>
              )}
              <Link to="/layanan"
                className="border-2 border-white/40 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/10 transition-colors text-sm">
                Lihat Persyaratan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
