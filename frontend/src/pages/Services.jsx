import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const iconMap = { document: '📄', family: '👨‍👩‍👧', home: '🏠', shield: '🛡️', default: '📋' };

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/village/services').then(res => {
      setServices(res.data.data);
      if (res.data.data.length > 0) setSelected(res.data.data[0]);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
      <div className="h-20 skeleton rounded-2xl" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="h-16 skeleton rounded-2xl" />)}
        </div>
        <div className="lg:col-span-2 h-80 skeleton rounded-2xl" />
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Layanan Desa</h1>
        <p className="text-gray-500 mt-2">Informasi persyaratan dan prosedur layanan administrasi desa</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Service List */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1 mb-3">Pilih Layanan</p>
          {services.map(service => (
            <button key={service.id} onClick={() => setSelected(service)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-150 ${
                selected?.id === service.id
                  ? 'border-primary-400 bg-primary-50 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-primary-200 hover:shadow-sm'
              }`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{iconMap[service.icon] || iconMap.default}</span>
                <div className="flex-1 min-w-0">
                  <div className={`font-semibold text-sm ${selected?.id === service.id ? 'text-primary-700' : 'text-gray-900'}`}>
                    {service.name}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{service.duration} • {service.cost}</div>
                </div>
                {selected?.id === service.id && (
                  <svg className="w-4 h-4 text-primary-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Service Detail */}
        {selected && (
          <div className="lg:col-span-2 card fade-in">
            {/* Header */}
            <div className="flex items-start gap-4 mb-6 pb-5 border-b border-gray-100">
              <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                {iconMap[selected.icon] || iconMap.default}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                <p className="text-gray-500 text-sm mt-1">{selected.description}</p>
              </div>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-blue-50 rounded-2xl p-4">
                <div className="text-xs text-blue-500 font-medium mb-1">⏱️ Waktu Proses</div>
                <div className="font-bold text-blue-800 text-sm">{selected.duration}</div>
              </div>
              <div className="bg-emerald-50 rounded-2xl p-4">
                <div className="text-xs text-emerald-500 font-medium mb-1">💰 Biaya</div>
                <div className="font-bold text-emerald-800 text-sm">{selected.cost}</div>
              </div>
            </div>

            {/* Requirements */}
            {selected.requirements && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
                  <span className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                  Persyaratan
                </h3>
                <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                  {selected.requirements.split('\n').filter(r => r.trim()).map((req, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg className="w-3 h-3 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm text-gray-700">{req.replace(/^\d+\.\s*/, '')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Procedure */}
            {selected.procedure && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
                  <span className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                  Prosedur
                </h3>
                <div className="space-y-3">
                  {selected.procedure.split('\n').filter(p => p.trim()).map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-7 h-7 bg-emerald-500 text-white rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 shadow-sm">
                        {i + 1}
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-xl px-4 py-2.5">
                        <span className="text-sm text-gray-700">{step.replace(/^\d+\.\s*/, '')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className="mt-8 bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">ℹ️</div>
        <div>
          <div className="font-semibold text-amber-800 mb-1 text-sm">Informasi Penting</div>
          <p className="text-sm text-amber-700 leading-relaxed">
            Semua layanan tersedia di Kantor Desa pada hari kerja <strong>Senin–Jumat, 08.00–15.00 WIB</strong>.
            Pastikan membawa dokumen <strong>asli beserta fotokopi</strong>. Semua layanan tidak dipungut biaya (gratis).
          </p>
        </div>
      </div>
    </div>
  );
};

export default Services;
