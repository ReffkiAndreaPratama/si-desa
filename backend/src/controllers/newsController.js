const { pool } = require('../config/database');
const path = require('path');
const fs = require('fs');

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

const getAll = async (req, res) => {
  try {
    const { search, category, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    let where = [];
    let params = [];

    if (search) { where.push('(title LIKE ? OR content LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (category) { where.push('category = ?'); params.push(category); }
    if (status) { where.push('n.status = ?'); params.push(status); }
    else { where.push('n.status = "published"'); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [rows] = await pool.query(
      `SELECT n.*, u.full_name as author_name FROM news n LEFT JOIN users u ON n.author_id = u.id ${whereClause} ORDER BY n.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM news n ${whereClause}`, params);
    res.json({ success: true, data: rows, pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getAllAdmin = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    let where = [];
    let params = [];

    if (search) { where.push('(n.title LIKE ? OR n.content LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (category) { where.push('n.category = ?'); params.push(category); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [rows] = await pool.query(
      `SELECT n.*, u.full_name as author_name FROM news n LEFT JOIN users u ON n.author_id = u.id ${whereClause} ORDER BY n.created_at DESC LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM news n ${whereClause}`, params);
    res.json({ success: true, data: rows, pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getBySlug = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT n.*, u.full_name as author_name FROM news n LEFT JOIN users u ON n.author_id = u.id WHERE n.slug = ? AND n.status = "published"', [req.params.slug]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const create = async (req, res) => {
  const { title, content, excerpt, category, status } = req.body;
  if (!title || !content) return res.status(400).json({ success: false, message: 'Judul dan konten wajib diisi.' });
  try {
    const slug = slugify(title);
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await pool.query(
      'INSERT INTO news (title, slug, content, excerpt, image, category, status, author_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, slug, content, excerpt || content.substring(0, 200), image, category || 'Berita', status || 'published', req.user.id]
    );
    res.status(201).json({ success: true, message: 'Berita berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const update = async (req, res) => {
  const { title, content, excerpt, category, status } = req.body;
  try {
    const [existing] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (!existing.length) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    let image = existing[0].image;
    if (req.file) {
      if (image) { const oldPath = path.join(__dirname, '../../public', image); if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath); }
      image = `/uploads/${req.file.filename}`;
    }
    await pool.query(
      'UPDATE news SET title=?, content=?, excerpt=?, image=?, category=?, status=? WHERE id=?',
      [title, content, excerpt || content.substring(0, 200), image, category, status, req.params.id]
    );
    res.json({ success: true, message: 'Berita berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const remove = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM news WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Berita tidak ditemukan.' });
    if (rows[0].image) { const imgPath = path.join(__dirname, '../../public', rows[0].image); if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); }
    await pool.query('DELETE FROM news WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Berita berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

module.exports = { getAll, getAllAdmin, getBySlug, getById, create, update, remove };
