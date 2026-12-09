const express = require('express');
const NotificationController = require('../controllers/notificationController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', NotificationController.list);
router.post('/', requireFields(['recipient_type', 'event_type', 'title', 'message']), NotificationController.create);
router.patch('/read-all', NotificationController.markAllAsRead);
router.patch('/:id/read', NotificationController.markAsRead);

module.exports = router;
