const express = require('express');
const ConversationController = require('../controllers/conversationController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', ConversationController.list);
router.get('/:id', ConversationController.getById);
router.post('/:id/satisfaction', requireFields(['rating']), ConversationController.rateSatisfaction);

module.exports = router;
