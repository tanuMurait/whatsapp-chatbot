const express = require('express');
const ChatbotController = require('../controllers/chatbotController');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

// Meta WhatsApp Cloud API Webhook
router.get('/webhook', ChatbotController.verifyWebhook);
router.post('/webhook', ChatbotController.receiveWebhook);

// Demo Simulator Endpoint
router.post(
  '/simulate',
  requireFields(['mobile_number', 'message']),
  ChatbotController.simulateMessage
);

module.exports = router;
