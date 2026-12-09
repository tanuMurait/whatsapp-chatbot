const express = require('express');
const DocumentController = require('../controllers/documentController');
const { uploadPdf } = require('../middlewares/uploadMiddleware');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', DocumentController.list);
router.get('/:id', DocumentController.getById);
router.get('/:id/download', DocumentController.download);
router.post(
  '/',
  uploadPdf.single('file'),
  requireFields(['customer_id']),
  DocumentController.upload
);
router.put('/:id', DocumentController.update);
router.delete('/:id', DocumentController.remove);

module.exports = router;
