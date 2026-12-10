const env = require('../config/env');
const ConversationModel = require('../models/conversationModel');
const ChatbotService = require('../services/chatbotService');

const ChatbotController = {
  verifyWebhook(req, res) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === env.whatsapp.verifyToken) {
      return res.status(200).send(challenge);
    }
    return res.status(403).json({ success: false, message: 'Webhook verification failed' });
  },

  async receiveWebhook(req, res, next) {
    try {
      const entry = req.body.entry?.[0];
      const change = entry?.changes?.[0]?.value;

      // Update delivery status when Meta sends status webhooks (sent / delivered / read / failed)
      const statuses = Array.isArray(change?.statuses) ? change.statuses : [];
      for (const st of statuses) {
        if (st.id && st.status) {
          await ConversationModel.updateDeliveryStatus(st.id, st.status).catch(() => {});
        }
      }

      const msg = change?.messages?.[0];
      if (!msg) {
        return res.status(200).json({ success: true, statusesProcessed: statuses.length });
      }

      const from = msg.from;
      const text = msg.text?.body || msg.button?.text || '';
      const result = await ChatbotService.handleIncomingMessage(from, text);

      return res.status(200).json({ success: true, data: result });
    } catch (err) {
      return next(err);
    }
  },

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
