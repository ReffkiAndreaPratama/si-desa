import React from 'react';
import { Link } from 'react-router-dom';

const Footer = ({ profile }) => {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-white text-base">{profile?.village_name || 'Desa Maju Bersama'}</div>
                <div className="text-xs text-gray-500">{profile?.district || 'Kecamatan Sejahtera'}</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed">
              {profile?.address || 'Jl. Raya Desa No. 1'}, {profile?.regency || 'Kabupaten Makmur'}, {profile?.province || 'Jawa Tengah'}
            </p>
            {profile?.postal_code && <p className="text-sm mt-1">Kode Pos: {profile.postal_code}</p>}
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Navigasi</h4>
            <ul className="space-y-2.5">
              {[['/', 'Beranda'], ['/profil', 'Profil Desa'], ['/berita', 'Berita & Pengumuman'], ['/layanan', 'Layanan Desa']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-sm hover:text-white transition-colors flex items-center gap-2">
                    <svg className="w-3 h-3 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Kontak</h4>
            <ul className="space-y-3">
              {profile?.phone && (
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">📞</div>
                  <a href={`tel:${profile.phone}`} className="hover:text-white transition-colors">{profile.phone}</a>
                </li>
              )}
              {profile?.email && (
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">✉️</div>
                  <a href={`mailto:${profile.email}`} className="hover:text-white transition-colors">{profile.email}</a>
                </li>
              )}
              {profile?.website && (
                <li className="flex items-center gap-3 text-sm">
                  <div className="w-7 h-7 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">🌐</div>
                  <span>{profile.website}</span>
                </li>
              )}
              <li className="flex items-start gap-3 text-sm">
                <div className="w-7 h-7 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">🕐</div>
                <div>
                  <div className="text-white text-xs font-medium">Jam Pelayanan</div>
                  <div>Senin – Jumat, 08.00 – 15.00</div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs">© {year} {profile?.village_name || 'Desa Maju Bersama'}. Sistem Informasi Desa.</p>
          <Link to="/admin" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">Admin Panel</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
