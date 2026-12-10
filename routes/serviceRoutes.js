const express = require('express');
const ServiceController = require('../controllers/serviceController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', ServiceController.list);
router.get('/:id', ServiceController.getById);
router.post('/', requireRole('Admin'), requireFields(['service_name', 'description']), ServiceController.create);
router.put('/:id', requireRole('Admin'), ServiceController.update);
router.delete('/:id', requireRole('Admin'), ServiceController.remove);

module.exports = router;
