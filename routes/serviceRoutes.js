const express = require('express');
const ServiceController = require('../controllers/serviceController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', ServiceController.list);
router.get('/:id', ServiceController.getById);
router.post('/', requireFields(['service_name', 'description']), ServiceController.create);
router.put('/:id', ServiceController.update);
router.delete('/:id', ServiceController.remove);

module.exports = router;
