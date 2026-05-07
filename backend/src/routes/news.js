const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getAll, getAllAdmin, getBySlug, getById, create, update, remove } = require('../controllers/newsController');
const { authenticate } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../public/uploads')),
  filename: (req, file, cb) => cb(null, `news-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Hanya file gambar yang diizinkan.'));
}});

// Public routes (must be before /:id)
router.get('/', getAll);
router.get('/slug/:slug', getBySlug);

// Admin routes (must be before /:id)
router.get('/admin/all', authenticate, getAllAdmin);
router.get('/:id', authenticate, getById);
router.post('/', authenticate, upload.single('image'), create);
router.put('/:id', authenticate, upload.single('image'), update);
router.delete('/:id', authenticate, remove);

module.exports = router;
