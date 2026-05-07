const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getProfile, updateProfile, getOrgStructure, createOrgMember, updateOrgMember, deleteOrgMember, getServices } = require('../controllers/villageController');
const { authenticate } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../public/uploads')),
  filename: (req, file, cb) => cb(null, `org-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

// Public routes
router.get('/profile', getProfile);
router.get('/org-structure', getOrgStructure);
router.get('/services', getServices);

// Admin routes
router.put('/profile', authenticate, updateProfile);
router.post('/org-structure', authenticate, upload.single('photo'), createOrgMember);
router.put('/org-structure/:id', authenticate, updateOrgMember);
router.delete('/org-structure/:id', authenticate, deleteOrgMember);

module.exports = router;
