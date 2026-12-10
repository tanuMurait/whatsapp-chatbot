const crypto = require('crypto');
const env = require('../config/env');

const WhatsAppService = {
  async sendText(to, text) {
    if (env.whatsapp.mode !== 'live' || !env.whatsapp.accessToken || !env.whatsapp.phoneNumberId) {
      return {
        mode: 'demo',
        messageId: `sim_${crypto.randomUUID()}`,
        deliveryStatus: 'delivered',
        to,
        type: 'text',
        body: text
      };
    }

    const url = `https://graph.facebook.com/v20.0/${env.whatsapp.phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`WhatsApp API error: ${errText}`);
    }

    const data = await response.json();
    return {
      ...data,
      mode: 'live',
      messageId: data.messages?.[0]?.id || null,
      deliveryStatus: 'sent'
    };
  },

  async sendDocument(to, { documentUrl, filename, caption }) {
    if (env.whatsapp.mode !== 'live' || !env.whatsapp.accessToken || !env.whatsapp.phoneNumberId) {
      return {
        mode: 'demo',
        messageId: `sim_${crypto.randomUUID()}`,
        deliveryStatus: 'delivered',
        to,
        type: 'document',
        document: {
          link: documentUrl,
          filename,
          caption
        }
      };
    }

    const url = `https://graph.facebook.com/v20.0/${env.whatsapp.phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'document',
        document: {
          link: documentUrl,
          filename,
          caption
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`WhatsApp API document error: ${errText}`);
    }

    const data = await response.json();
    return {
      ...data,
      mode: 'live',
      messageId: data.messages?.[0]?.id || null,
      deliveryStatus: 'sent'
    };
  }
};

module.exports = WhatsAppService;
