const express = require('express');
const ChatbotController = require('../controllers/chatbotController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

// Meta WhatsApp Cloud API Webhook (public for Meta verification & events)
router.get('/webhook', ChatbotController.verifyWebhook);
router.post('/webhook', ChatbotController.receiveWebhook);

// Protected Simulator Endpoint
router.post(
  '/simulate',
  requireAuth,
  requireFields(['mobile_number', 'message']),
  ChatbotController.simulateMessage
);

module.exports = router;
