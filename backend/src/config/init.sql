-- ============================================
-- Sistem Informasi Desa - Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS si_desa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE si_desa;

-- Users table (Admin)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  role ENUM('admin', 'staff') DEFAULT 'staff',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Citizens table (Data Penduduk)
CREATE TABLE IF NOT EXISTS citizens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nik VARCHAR(16) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  gender ENUM('Laki-laki', 'Perempuan') NOT NULL,
  birth_place VARCHAR(100),
  birth_date DATE,
  address TEXT,
  rt VARCHAR(5),
  rw VARCHAR(5),
  religion ENUM('Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu') DEFAULT 'Islam',
  marital_status ENUM('Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati') DEFAULT 'Belum Kawin',
  occupation VARCHAR(100),
  education VARCHAR(50),
  family_card_no VARCHAR(16),
  status ENUM('Aktif', 'Pindah', 'Meninggal') DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- News table (Berita & Pengumuman)
CREATE TABLE IF NOT EXISTS news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  content LONGTEXT NOT NULL,
  excerpt TEXT,
  image VARCHAR(255),
  category ENUM('Berita', 'Pengumuman', 'Kegiatan', 'Informasi') DEFAULT 'Berita',
  status ENUM('published', 'draft') DEFAULT 'published',
  author_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Village Profile table
CREATE TABLE IF NOT EXISTS village_profile (
  id INT AUTO_INCREMENT PRIMARY KEY,
  village_name VARCHAR(100) NOT NULL,
  district VARCHAR(100),
  regency VARCHAR(100),
  province VARCHAR(100),
  postal_code VARCHAR(10),
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(100),
  website VARCHAR(100),
  history LONGTEXT,
  vision TEXT,
  mission LONGTEXT,
  area_size VARCHAR(50),
  population_total INT DEFAULT 0,
  logo VARCHAR(255),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Organizational Structure
CREATE TABLE IF NOT EXISTS org_structure (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  position VARCHAR(100) NOT NULL,
  photo VARCHAR(255),
  order_no INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Documents (Surat Menyurat)
CREATE TABLE IF NOT EXISTS documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doc_type ENUM('Surat Keterangan', 'Surat Domisili', 'Surat Keterangan Tidak Mampu', 'Surat Pengantar', 'Surat Keterangan Usaha') NOT NULL,
  citizen_id INT NOT NULL,
  purpose TEXT,
  doc_number VARCHAR(50),
  issued_date DATE,
  issued_by INT,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE CASCADE,
  FOREIGN KEY (issued_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Services Info
CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  requirements LONGTEXT,
  `procedure` TEXT,
  duration VARCHAR(50),
  cost VARCHAR(50) DEFAULT 'Gratis',
  icon VARCHAR(50),
  order_no INT DEFAULT 0
);

-- ============================================
-- Default Data
-- ============================================

-- Default admin user (password: admin123)
INSERT IGNORE INTO users (username, password, full_name, role) VALUES 
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator Desa', 'admin'),
('staff', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Staff Desa', 'staff');

-- Default village profile
INSERT IGNORE INTO village_profile (id, village_name, district, regency, province, history, vision, mission) VALUES 
(1, 'Desa Maju Bersama', 'Kecamatan Sejahtera', 'Kabupaten Makmur', 'Jawa Tengah',
'Desa Maju Bersama didirikan pada tahun 1945 dan telah berkembang menjadi desa yang maju dan sejahtera.',
'Terwujudnya Desa Maju Bersama yang Mandiri, Sejahtera, dan Berbudaya',
'1. Meningkatkan kualitas pelayanan publik\n2. Mengembangkan potensi ekonomi desa\n3. Meningkatkan kualitas SDM\n4. Menjaga kelestarian lingkungan');

-- Default services
INSERT IGNORE INTO services (name, description, requirements, `procedure`, duration, cost, icon, order_no) VALUES
('Surat Keterangan', 'Surat keterangan domisili dan kependudukan', '1. Fotokopi KTP\n2. Fotokopi KK\n3. Surat pengantar RT/RW', '1. Datang ke kantor desa\n2. Isi formulir\n3. Tunggu proses\n4. Ambil surat', '1-2 hari kerja', 'Gratis', 'document', 1),
('Kartu Keluarga', 'Pembuatan dan perubahan kartu keluarga', '1. KTP asli\n2. Akta nikah/lahir\n3. Surat pindah (jika pindah)', '1. Siapkan dokumen\n2. Datang ke Disdukcapil\n3. Isi formulir\n4. Tunggu proses', '3-5 hari kerja', 'Gratis', 'family', 2),
('Surat Domisili', 'Surat keterangan tempat tinggal', '1. Fotokopi KTP\n2. Fotokopi KK\n3. Surat pengantar RT/RW', '1. Datang ke kantor desa\n2. Isi formulir\n3. Tunggu proses\n4. Ambil surat', '1 hari kerja', 'Gratis', 'home', 3),
('Surat Tidak Mampu', 'Surat keterangan tidak mampu untuk keperluan sosial', '1. Fotokopi KTP\n2. Fotokopi KK\n3. Surat pengantar RT/RW\n4. Foto rumah', '1. Datang ke kantor desa\n2. Verifikasi lapangan\n3. Proses surat\n4. Ambil surat', '2-3 hari kerja', 'Gratis', 'shield', 4);

-- Sample citizens
INSERT IGNORE INTO citizens (nik, name, gender, birth_place, birth_date, address, rt, rw, religion, marital_status, occupation, education, family_card_no, status) VALUES
('3301010101010001', 'Budi Santoso', 'Laki-laki', 'Semarang', '1985-05-15', 'Jl. Merdeka No. 1', '001', '001', 'Islam', 'Kawin', 'Petani', 'SMA', '3301010101010001', 'Aktif'),
('3301010101010002', 'Siti Rahayu', 'Perempuan', 'Semarang', '1990-08-20', 'Jl. Merdeka No. 2', '001', '001', 'Islam', 'Kawin', 'Ibu Rumah Tangga', 'SMA', '3301010101010001', 'Aktif'),
('3301010101010003', 'Ahmad Fauzi', 'Laki-laki', 'Yogyakarta', '1978-03-10', 'Jl. Pahlawan No. 5', '002', '001', 'Islam', 'Kawin', 'Wiraswasta', 'S1', '3301010101010003', 'Aktif'),
('3301010101010004', 'Dewi Lestari', 'Perempuan', 'Solo', '1995-12-25', 'Jl. Pahlawan No. 7', '002', '001', 'Islam', 'Belum Kawin', 'Pelajar/Mahasiswa', 'SMA', '3301010101010003', 'Aktif'),
('3301010101010005', 'Hendra Wijaya', 'Laki-laki', 'Semarang', '1982-07-08', 'Jl. Diponegoro No. 3', '003', '002', 'Kristen', 'Kawin', 'PNS', 'S1', '3301010101010005', 'Aktif');

-- Sample news
INSERT IGNORE INTO news (title, slug, content, excerpt, category, status, author_id) VALUES
('Selamat Datang di Website Desa Maju Bersama', 'selamat-datang-website-desa', 'Kami dengan bangga mempersembahkan website resmi Desa Maju Bersama. Website ini hadir untuk memudahkan warga dalam mengakses informasi dan layanan desa.', 'Website resmi Desa Maju Bersama kini telah hadir untuk melayani warga.', 'Pengumuman', 'published', 1),
('Gotong Royong Pembersihan Lingkungan', 'gotong-royong-pembersihan', 'Kegiatan gotong royong pembersihan lingkungan desa dilaksanakan setiap minggu pertama bulan ini. Seluruh warga diharapkan berpartisipasi aktif.', 'Kegiatan gotong royong rutin desa untuk menjaga kebersihan lingkungan.', 'Kegiatan', 'published', 1),
('Pengumuman Pembagian BLT Dana Desa', 'pengumuman-blt-dana-desa', 'Kepada seluruh warga yang terdaftar sebagai penerima BLT Dana Desa, harap datang ke kantor desa pada tanggal yang telah ditentukan dengan membawa KTP dan KK asli.', 'Informasi pembagian BLT Dana Desa untuk warga yang berhak.', 'Pengumuman', 'published', 1);

-- Org structure
INSERT IGNORE INTO org_structure (name, position, order_no) VALUES
('H. Suparman', 'Kepala Desa', 1),
('Bambang Sutrisno', 'Sekretaris Desa', 2),
('Slamet Riyadi', 'Kaur Keuangan', 3),
('Wahyu Hidayat', 'Kaur Perencanaan', 4),
('Rina Susanti', 'Kasi Pemerintahan', 5),
('Doni Prasetyo', 'Kasi Kesejahteraan', 6);
