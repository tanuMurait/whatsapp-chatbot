const express = require('express');
const CustomerController = require('../controllers/customerController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', CustomerController.list);
router.get('/:id', CustomerController.getById);
router.get('/:id/dashboard', CustomerController.getDashboard);
router.post('/', requireFields(['name', 'mobile_number']), CustomerController.create);
router.put('/:id', CustomerController.update);
router.delete('/:id', CustomerController.remove);

module.exports = router;
