import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [orgStructure, setOrgStructure] = useState([]);
  const [activeTab, setActiveTab] = useState('sejarah');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/village/profile'),
      api.get('/village/org-structure'),
    ]).then(([p, o]) => {
      setProfile(p.data.data);
      setOrgStructure(o.data.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: 'sejarah', label: 'Sejarah', icon: '📜' },
    { id: 'visi-misi', label: 'Visi & Misi', icon: '🎯' },
    { id: 'struktur', label: 'Struktur Organisasi', icon: '🏛️' },
  ];

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
      <div className="h-40 skeleton rounded-3xl" />
      <div className="h-10 skeleton rounded-xl w-1/2" />
      <div className="h-64 skeleton rounded-2xl" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 fade-in">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-600 to-blue-700 rounded-3xl p-8 md:p-10 text-white mb-8 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full" />
        </div>
        <div className="relative">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 border border-white/30">
              🏡
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">{profile?.village_name || 'Desa Maju Bersama'}</h1>
              <p className="text-primary-200 mt-1">{profile?.district}, {profile?.regency}, {profile?.province}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {profile?.area_size && (
                  <span className="bg-white/20 backdrop-blur-sm border border-white/20 px-3 py-1 rounded-full text-xs">
                    📐 Luas: {profile.area_size}
                  </span>
                )}
                {profile?.postal_code && (
                  <span className="bg-white/20 backdrop-blur-sm border border-white/20 px-3 py-1 rounded-full text-xs">
                    📮 Kode Pos: {profile.postal_code}
                  </span>
                )}
                {profile?.phone && (
                  <span className="bg-white/20 backdrop-blur-sm border border-white/20 px-3 py-1 rounded-full text-xs">
                    📞 {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-2xl w-fit">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}>
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="fade-in">
        {activeTab === 'sejarah' && (
          <div className="card">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center text-xl">📜</div>
              <h2 className="text-xl font-bold text-gray-900">Sejarah Desa</h2>
            </div>
            <div className="text-gray-600 leading-relaxed whitespace-pre-line text-sm md:text-base">
              {profile?.history || (
                <div className="text-center py-10 text-gray-400">
                  <div className="text-4xl mb-3">📝</div>
                  <p>Informasi sejarah desa belum tersedia.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'visi-misi' && (
          <div className="space-y-5">
            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-primary-100 rounded-2xl flex items-center justify-center text-xl">🎯</div>
                <h2 className="text-xl font-bold text-gray-900">Visi</h2>
              </div>
              <blockquote className="border-l-4 border-primary-400 pl-5 py-2">
                <p className="text-gray-700 text-lg font-medium italic leading-relaxed">
                  "{profile?.vision || 'Visi desa belum tersedia.'}"
                </p>
              </blockquote>
            </div>

            <div className="card">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-emerald-100 rounded-2xl flex items-center justify-center text-xl">🚀</div>
                <h2 className="text-xl font-bold text-gray-900">Misi</h2>
              </div>
              {profile?.mission ? (
                <ol className="space-y-3">
                  {profile.mission.split('\n').filter(m => m.trim()).map((m, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                      <span className="text-gray-700 text-sm leading-relaxed">{m.replace(/^\d+\.\s*/, '')}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-gray-400 text-center py-6">Misi desa belum tersedia.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'struktur' && (
          <div className="card">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-100 rounded-2xl flex items-center justify-center text-xl">🏛️</div>
              <h2 className="text-xl font-bold text-gray-900">Struktur Organisasi Desa</h2>
            </div>
            {orgStructure.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-3">👥</div>
                <p>Data struktur organisasi belum tersedia.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {orgStructure.map((member, i) => (
                  <div key={member.id}
                    className={`text-center p-4 rounded-2xl border transition-all hover:shadow-md ${i === 0 ? 'border-primary-200 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}>
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-3 overflow-hidden shadow-sm">
                      {member.photo
                        ? <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                        : member.name?.charAt(0)
                      }
                    </div>
                    <div className={`font-semibold text-sm ${i === 0 ? 'text-primary-800' : 'text-gray-900'}`}>{member.name}</div>
                    <div className={`text-xs mt-1 font-medium ${i === 0 ? 'text-primary-600' : 'text-gray-500'}`}>{member.position}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
