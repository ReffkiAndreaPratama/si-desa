const { pool } = require('../config/database');

const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM village_profile WHERE id = 1');
    res.json({ success: true, data: rows[0] || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const updateProfile = async (req, res) => {
  const { village_name, district, regency, province, postal_code, address, phone, email, website, history, vision, mission, area_size } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM village_profile WHERE id = 1');
    if (existing.length) {
      await pool.query(
        'UPDATE village_profile SET village_name=?, district=?, regency=?, province=?, postal_code=?, address=?, phone=?, email=?, website=?, history=?, vision=?, mission=?, area_size=? WHERE id=1',
        [village_name, district, regency, province, postal_code, address, phone, email, website, history, vision, mission, area_size]
      );
    } else {
      await pool.query(
        'INSERT INTO village_profile (id, village_name, district, regency, province, postal_code, address, phone, email, website, history, vision, mission, area_size) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [village_name, district, regency, province, postal_code, address, phone, email, website, history, vision, mission, area_size]
      );
    }
    res.json({ success: true, message: 'Profil desa berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getOrgStructure = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM org_structure ORDER BY order_no ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const createOrgMember = async (req, res) => {
  const { name, position, order_no } = req.body;
  if (!name || !position) return res.status(400).json({ success: false, message: 'Nama dan jabatan wajib diisi.' });
  try {
    const photo = req.file ? `/uploads/${req.file.filename}` : null;
    const [result] = await pool.query('INSERT INTO org_structure (name, position, photo, order_no) VALUES (?, ?, ?, ?)', [name, position, photo, order_no || 0]);
    res.status(201).json({ success: true, message: 'Anggota berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const updateOrgMember = async (req, res) => {
  const { name, position, order_no } = req.body;
  try {
    await pool.query('UPDATE org_structure SET name=?, position=?, order_no=? WHERE id=?', [name, position, order_no, req.params.id]);
    res.json({ success: true, message: 'Data berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const deleteOrgMember = async (req, res) => {
  try {
    await pool.query('DELETE FROM org_structure WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Data berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getServices = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, description, requirements, `procedure`, duration, cost, icon, order_no FROM services ORDER BY order_no ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

module.exports = { getProfile, updateProfile, getOrgStructure, createOrgMember, updateOrgMember, deleteOrgMember, getServices };
