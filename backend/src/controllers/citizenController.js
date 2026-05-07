const { pool } = require('../config/database');

const getAll = async (req, res) => {
  try {
    const { search, gender, status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let where = [];
    let params = [];

    if (search) {
      where.push('(name LIKE ? OR nik LIKE ? OR address LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (gender) { where.push('gender = ?'); params.push(gender); }
    if (status) { where.push('status = ?'); params.push(status); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [rows] = await pool.query(`SELECT * FROM citizens ${whereClause} ORDER BY name ASC LIMIT ? OFFSET ?`, [...params, parseInt(limit), parseInt(offset)]);
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM citizens ${whereClause}`, params);

    res.json({ success: true, data: rows, pagination: { total, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const getById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM citizens WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Data penduduk tidak ditemukan.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const create = async (req, res) => {
  const { nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status } = req.body;
  if (!nik || !name || !gender) return res.status(400).json({ success: false, message: 'NIK, nama, dan jenis kelamin wajib diisi.' });
  try {
    const [existing] = await pool.query('SELECT id FROM citizens WHERE nik = ?', [nik]);
    if (existing.length) return res.status(400).json({ success: false, message: 'NIK sudah terdaftar.' });
    const [result] = await pool.query(
      'INSERT INTO citizens (nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status || 'Aktif']
    );
    res.status(201).json({ success: true, message: 'Data penduduk berhasil ditambahkan.', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const update = async (req, res) => {
  const { nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM citizens WHERE nik = ? AND id != ?', [nik, req.params.id]);
    if (existing.length) return res.status(400).json({ success: false, message: 'NIK sudah digunakan oleh penduduk lain.' });
    await pool.query(
      'UPDATE citizens SET nik=?, name=?, gender=?, birth_place=?, birth_date=?, address=?, rt=?, rw=?, religion=?, marital_status=?, occupation=?, education=?, family_card_no=?, status=? WHERE id=?',
      [nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status, req.params.id]
    );
    res.json({ success: true, message: 'Data penduduk berhasil diperbarui.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const remove = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id FROM citizens WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Data tidak ditemukan.' });
    await pool.query('DELETE FROM citizens WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Data penduduk berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const exportCSV = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, status FROM citizens ORDER BY name ASC');
    const headers = ['NIK', 'Nama', 'Jenis Kelamin', 'Tempat Lahir', 'Tanggal Lahir', 'Alamat', 'RT', 'RW', 'Agama', 'Status Perkawinan', 'Pekerjaan', 'Pendidikan', 'Status'];
    const csvRows = [headers.join(',')];
    rows.forEach(r => {
      csvRows.push([r.nik, `"${r.name}"`, r.gender, `"${r.birth_place || ''}"`, r.birth_date ? r.birth_date.toISOString().split('T')[0] : '', `"${r.address || ''}"`, r.rt, r.rw, r.religion, r.marital_status, `"${r.occupation || ''}"`, r.education, r.status].join(','));
    });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=data-penduduk.csv');
    res.send('\uFEFF' + csvRows.join('\n'));
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengekspor data.' });
  }
};

const getStats = async (req, res) => {
  try {
    const [[total]] = await pool.query('SELECT COUNT(*) as total FROM citizens WHERE status = "Aktif"');
    const [[male]] = await pool.query('SELECT COUNT(*) as total FROM citizens WHERE gender = "Laki-laki" AND status = "Aktif"');
    const [[female]] = await pool.query('SELECT COUNT(*) as total FROM citizens WHERE gender = "Perempuan" AND status = "Aktif"');
    const [byReligion] = await pool.query('SELECT religion, COUNT(*) as total FROM citizens WHERE status = "Aktif" GROUP BY religion');
    const [byMarital] = await pool.query('SELECT marital_status, COUNT(*) as total FROM citizens WHERE status = "Aktif" GROUP BY marital_status');
    const [byAge] = await pool.query(`
      SELECT 
        SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, CURDATE()) < 15 THEN 1 ELSE 0 END) as anak,
        SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, CURDATE()) BETWEEN 15 AND 64 THEN 1 ELSE 0 END) as produktif,
        SUM(CASE WHEN TIMESTAMPDIFF(YEAR, birth_date, CURDATE()) >= 65 THEN 1 ELSE 0 END) as lansia
      FROM citizens WHERE status = "Aktif"
    `);
    res.json({ success: true, data: { total: total.total, male: male.total, female: female.total, byReligion, byMarital, byAge: byAge[0] } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

module.exports = { getAll, getById, create, update, remove, exportCSV, getStats };
