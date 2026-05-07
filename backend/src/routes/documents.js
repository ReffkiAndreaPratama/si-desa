const express = require('express');
const router = express.Router();
const { getAll, create, generatePDF } = require('../controllers/documentController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, getAll);
router.post('/', authenticate, create);
router.get('/:id/pdf', authenticate, generatePDF);

module.exports = router;
