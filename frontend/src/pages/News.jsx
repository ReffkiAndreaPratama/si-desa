import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { formatDate } from '../utils/helpers';

const CategoryBadge = ({ cat }) => {
  const map = { Berita: 'badge-blue', Pengumuman: 'badge-yellow', Kegiatan: 'badge-green', Informasi: 'badge-purple' };
  return <span className={`badge ${map[cat] || 'badge-gray'}`}>{cat}</span>;
};

const NewsCard = ({ item, featured = false }) => (
  <Link to={`/berita/${item.slug}`}
    className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex ${featured ? 'flex-col md:flex-row' : 'flex-col'}`}>
    <div className={`relative overflow-hidden flex-shrink-0 ${featured ? 'h-52 md:h-auto md:w-72' : 'h-44'}`}>
      {item.image
        ? <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        : <div className="w-full h-full bg-gradient-to-br from-primary-100 to-blue-50 flex items-center justify-center">
            <span className="text-5xl opacity-30">📰</span>
          </div>
      }
      <div className="absolute top-3 left-3"><CategoryBadge cat={item.category} /></div>
    </div>
    <div className="p-5 flex flex-col flex-1">
      <h3 className={`font-semibold text-gray-900 group-hover:text-primary-600 transition-colors leading-snug ${featured ? 'text-lg mb-2' : 'text-sm mb-2 line-clamp-2'}`}>
        {item.title}
      </h3>
      <p className={`text-gray-500 flex-1 ${featured ? 'text-sm line-clamp-3' : 'text-xs line-clamp-2'}`}>{item.excerpt}</p>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
        <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
        <span className="text-xs text-primary-600 font-medium">Baca selengkapnya →</span>
      </div>
    </div>
  </Link>
);

const NewsList = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      const res = await api.get(`/news?${params}`);
      setNews(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNews(); }, [page, category]);
  useEffect(() => {
    const t = setTimeout(fetchNews, 400);
    return () => clearTimeout(t);
  }, [search]);

  const categories = ['Berita', 'Pengumuman', 'Kegiatan', 'Informasi'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Berita & Pengumuman</h1>
        <p className="text-gray-500 mt-2">Informasi terkini dari {pagination ? `${pagination.total} artikel` : 'desa'}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Cari berita..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input-field pl-10" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { setCategory(''); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!category ? 'bg-primary-500 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            Semua
          </button>
          {categories.map(c => (
            <button key={c} onClick={() => { setCategory(c); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === c ? 'bg-primary-500 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              <div className="h-44 skeleton" />
              <div className="p-5 space-y-2">
                <div className="h-4 skeleton w-3/4" />
                <div className="h-3 skeleton" />
                <div className="h-3 skeleton w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : news.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">📭</div>
          <p className="text-gray-600 font-medium">Tidak ada berita ditemukan</p>
          <p className="text-gray-400 text-sm mt-1">Coba ubah kata kunci atau kategori</p>
        </div>
      ) : (
        <>
          {/* Featured first item */}
          {page === 1 && !search && !category && news.length > 0 && (
            <div className="mb-5">
              <NewsCard item={news[0]} featured />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(page === 1 && !search && !category ? news.slice(1) : news).map(item => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${p === page ? 'bg-primary-500 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
              {p}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))} disabled={page === pagination.totalPages}
            className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

const NewsDetail = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    setLoading(true);
    api.get(`/news/slug/${slug}`)
      .then(res => {
        setArticle(res.data.data);
        return api.get(`/news?category=${res.data.data.category}&limit=3`);
      })
      .then(res => setRelated(res.data.data.filter(n => n.slug !== slug)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="space-y-4">
        <div className="h-8 skeleton w-3/4" />
        <div className="h-4 skeleton w-1/2" />
        <div className="h-64 skeleton rounded-2xl" />
        <div className="space-y-2">
          {[1,2,3,4].map(i => <div key={i} className="h-4 skeleton" />)}
        </div>
      </div>
    </div>
  );

  if (!article) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">🔍</div>
      <p className="text-gray-600 font-medium">Berita tidak ditemukan</p>
      <Link to="/berita" className="btn-primary mt-4 inline-flex">← Kembali ke Berita</Link>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 fade-in">
      <Link to="/berita" className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mb-6 text-sm font-medium group">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Kembali ke Berita
      </Link>

      <article className="card">
        {/* Meta */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className={`badge ${article.category === 'Berita' ? 'badge-blue' : article.category === 'Pengumuman' ? 'badge-yellow' : 'badge-green'}`}>
            {article.category}
          </span>
          <span className="text-sm text-gray-400">{formatDate(article.created_at)}</span>
          {article.author_name && <span className="text-sm text-gray-400">• {article.author_name}</span>}
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 leading-tight">{article.title}</h1>

        {article.image && (
          <img src={article.image} alt={article.title}
            className="w-full rounded-2xl mb-6 max-h-96 object-cover shadow-sm" />
        )}

        <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-line text-sm md:text-base">
          {article.content}
        </div>
      </article>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Berita Terkait</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.slice(0, 2).map(item => (
              <Link key={item.id} to={`/berita/${item.slug}`}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all group flex gap-3 p-3">
                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                  {item.image
                    ? <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">📰</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">{item.title}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(item.created_at)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const News = () => {
  const { slug } = useParams();
  return slug ? <NewsDetail /> : <NewsList />;
};

export default News;
