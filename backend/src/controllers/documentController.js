const { pool } = require('../config/database');
const PDFDocument = require('pdfkit');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT d.*, c.name as citizen_name, c.nik, c.address, u.full_name as issued_by_name
      FROM documents d
      JOIN citizens c ON d.citizen_id = c.id
      LEFT JOIN users u ON d.issued_by = u.id
      ORDER BY d.created_at DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const create = async (req, res) => {
  const { citizen_id, doc_type, purpose } = req.body;
  if (!citizen_id || !doc_type) return res.status(400).json({ success: false, message: 'Data tidak lengkap.' });
  try {
    const year = new Date().getFullYear();
    const [[{ count }]] = await pool.query('SELECT COUNT(*) as count FROM documents WHERE YEAR(created_at) = ?', [year]);
    const docNumber = `${String(count + 1).padStart(3, '0')}/DS-MB/${year}`;
    const [result] = await pool.query(
      'INSERT INTO documents (doc_type, citizen_id, purpose, doc_number, issued_date, issued_by, status) VALUES (?, ?, ?, ?, CURDATE(), ?, "approved")',
      [doc_type, citizen_id, purpose, docNumber, req.user.id]
    );
    res.status(201).json({ success: true, message: 'Surat berhasil dibuat.', id: result.insertId, doc_number: docNumber });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

const generatePDF = async (req, res) => {
  try {
    const [docs] = await pool.query(`
      SELECT d.*, c.name, c.nik, c.address, c.gender, c.birth_place, c.birth_date, c.religion, c.marital_status, c.occupation, c.rt, c.rw,
             u.full_name as issued_by_name, vp.village_name, vp.district, vp.regency, vp.province
      FROM documents d
      JOIN citizens c ON d.citizen_id = c.id
      LEFT JOIN users u ON d.issued_by = u.id
      LEFT JOIN village_profile vp ON vp.id = 1
      WHERE d.id = ?
    `, [req.params.id]);

    if (!docs.length) return res.status(404).json({ success: false, message: 'Dokumen tidak ditemukan.' });
    const doc = docs[0];

    const formatDate = (date) => {
      if (!date) return '-';
      const d = new Date(date);
      const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    const pdf = new PDFDocument({ size: 'A4', margin: 60 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=surat-${doc.doc_number.replace(/\//g, '-')}.pdf`);
    pdf.pipe(res);

    // Header
    pdf.fontSize(14).font('Helvetica-Bold').text('PEMERINTAH DESA ' + (doc.village_name || 'MAJU BERSAMA').toUpperCase(), { align: 'center' });
    pdf.fontSize(11).font('Helvetica').text(`Kecamatan ${doc.district || '-'}, Kabupaten ${doc.regency || '-'}`, { align: 'center' });
    pdf.moveDown(0.3);
    pdf.moveTo(60, pdf.y).lineTo(535, pdf.y).lineWidth(2).stroke();
    pdf.moveTo(60, pdf.y + 2).lineTo(535, pdf.y + 2).lineWidth(0.5).stroke();
    pdf.moveDown(0.8);

    // Title
    pdf.fontSize(13).font('Helvetica-Bold').text(doc.doc_type.toUpperCase(), { align: 'center' });
    pdf.fontSize(11).font('Helvetica').text(`Nomor: ${doc.doc_number}`, { align: 'center' });
    pdf.moveDown(1);

    // Body
    pdf.fontSize(11).font('Helvetica').text('Yang bertanda tangan di bawah ini, Kepala Desa ' + (doc.village_name || 'Maju Bersama') + ', menerangkan bahwa:');
    pdf.moveDown(0.8);

    const fields = [
      ['Nama', doc.name],
      ['NIK', doc.nik],
      ['Jenis Kelamin', doc.gender],
      ['Tempat/Tgl Lahir', `${doc.birth_place || '-'}, ${formatDate(doc.birth_date)}`],
      ['Agama', doc.religion || '-'],
      ['Status Perkawinan', doc.marital_status || '-'],
      ['Pekerjaan', doc.occupation || '-'],
      ['Alamat', `RT ${doc.rt || '-'}/RW ${doc.rw || '-'}, ${doc.address || '-'}`],
    ];

    fields.forEach(([label, value]) => {
      pdf.text(`${label.padEnd(20, ' ')} : ${value}`, { indent: 20 });
    });

    pdf.moveDown(1);
    const purposeText = doc.doc_type === 'Surat Keterangan' ? `Bahwa orang tersebut di atas adalah benar warga ${doc.village_name || 'Desa Maju Bersama'} yang berdomisili di alamat tersebut.`
      : doc.doc_type === 'Surat Domisili' ? `Bahwa orang tersebut di atas benar-benar berdomisili di ${doc.village_name || 'Desa Maju Bersama'}.`
      : `Surat ini dibuat untuk keperluan: ${doc.purpose || '-'}.`;

    pdf.text(purposeText);
    pdf.moveDown(0.5);
    pdf.text('Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.');

    // Signature
    pdf.moveDown(2);
    const signX = 350;
    pdf.text(`${doc.village_name || 'Desa Maju Bersama'}, ${formatDate(doc.issued_date)}`, signX, pdf.y, { width: 200, align: 'center' });
    pdf.text('Kepala Desa', signX, pdf.y, { width: 200, align: 'center' });
    pdf.moveDown(3);
    pdf.font('Helvetica-Bold').text(doc.issued_by_name || 'Kepala Desa', signX, pdf.y, { width: 200, align: 'center' });

    pdf.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Gagal membuat PDF.' });
  }
};

module.exports = { getAll, create, generatePDF };
