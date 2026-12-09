const express = require('express');
const TemplateController = require('../controllers/templateController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', TemplateController.list);
router.get('/:id', TemplateController.getById);
router.post('/', requireFields(['template_name', 'body']), TemplateController.create);
router.put('/:id', TemplateController.update);
router.delete('/:id', TemplateController.remove);

module.exports = router;
