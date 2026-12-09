const env = require('../config/env');
const ChatbotService = require('../services/chatbotService');

const ChatbotController = {
  // Meta WhatsApp Webhook Verification (GET)
  verifyWebhook(req, res) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === env.whatsapp.verifyToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ success: false, message: 'Webhook verification failed' });
  },

  // Meta WhatsApp Webhook Receiver (POST)
  async receiveWebhook(req, res, next) {
    try {
      const entry = req.body.entry?.[0];
      const change = entry?.changes?.[0]?.value;
      const msg = change?.messages?.[0];

      if (!msg) {
        return res.status(200).json({ success: true, ignored: true });
      }

      const from = msg.from;
      const text = msg.text?.body || msg.button?.text || '';
      const result = await ChatbotService.handleIncomingMessage(from, text);

      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  },

  // Demo-friendly endpoint to simulate WhatsApp messages from Postman / curl
  async simulateMessage(req, res, next) {
    try {
      const { mobile_number, message } = req.body;
      const result = await ChatbotService.handleIncomingMessage(mobile_number, message);
      return res.json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = ChatbotController;
