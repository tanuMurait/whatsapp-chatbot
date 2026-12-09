const env = require('../config/env');
const DocumentModel = require('../models/documentModel');
const ServiceModel = require('../models/serviceModel');

const DOC_KEYWORDS = [
  { keywords: ['gst certificate', 'gst cert'], category: 'Tax Documents', subType: 'GST Certificate' },
  { keywords: ['gstr-1', 'gstr 1', 'gstr1'], category: 'Tax Documents', subType: 'GSTR-1' },
  { keywords: ['gstr-3b', 'gstr 3b', 'gstr3b'], category: 'Tax Documents', subType: 'GSTR-3B' },
  { keywords: ['gstr-9', 'gstr 9', 'gstr9'], category: 'Tax Documents', subType: 'GSTR-9' },
  { keywords: ['gst return', 'gst returns'], category: 'Tax Documents', subType: 'GST Returns' },
  { keywords: ['gst registration'], category: 'Tax Documents', subType: 'GST Registration' },
  { keywords: ['audit report'], category: 'Audit Documents', subType: 'Audit Report' },
  { keywords: ['balance sheet'], category: 'Audit Documents', subType: 'Balance Sheet' },
  { keywords: ['profit & loss', 'profit and loss', 'p&l'], category: 'Audit Documents', subType: 'Profit & Loss' },
  { keywords: ['cash flow'], category: 'Audit Documents', subType: 'Cash Flow' },
  { keywords: ['tax audit'], category: 'Audit Documents', subType: 'Tax Audit' },
  { keywords: ['pan', 'pan card'], category: 'Compliance', subType: 'PAN' },
  { keywords: ['tan'], category: 'Compliance', subType: 'TAN' },
  { keywords: ['msme'], category: 'Compliance', subType: 'MSME' },
  { keywords: ['udyam'], category: 'Compliance', subType: 'UDYAM' },
  { keywords: ['fssai'], category: 'Compliance', subType: 'FSSAI' },
  { keywords: ['shop license'], category: 'Compliance', subType: 'Shop License' },
  { keywords: ['bank statement'], category: 'Financial', subType: 'Bank Statement' },
  { keywords: ['itr', 'income tax return'], category: 'Financial', subType: 'ITR' },
  { keywords: ['salary report', 'payslip'], category: 'Financial', subType: 'Salary Report' }
];

const AiSearchService = {
  async analyzeQuery(text, customerId) {
    const lower = text.toLowerCase().trim();

    // 1. Check service-list intent
    if (
      lower.includes('what services') ||
      lower.includes('services do you provide') ||
      lower === 'services'
    ) {
      return { intent: 'SERVICES_MENU', confidence: 0.96 };
    }

    // 2. Check specific document keyword match
    for (const entry of DOC_KEYWORDS) {
      if (entry.keywords.some((kw) => lower.includes(kw))) {
        const docs = customerId
          ? await DocumentModel.findForCustomerSearch(customerId, {
              category: entry.category,
              query: entry.subType
            })
          : [];
        return {
          intent: 'DOCUMENT_REQUEST',
          confidence: 0.94,
          category: entry.category,
          subType: entry.subType,
          matchedDocument: docs[0] || null
        };
      }
    }

    // 3. Check general document search in customer's vault
    if (customerId && (lower.includes('send') || lower.includes('document') || lower.includes('pdf') || lower.includes('certificate'))) {
      const cleaned = lower
        .replace(/\b(send|my|me|get|give|please|can|you|download|document|pdf)\b/g, ' ')
        .trim();
      if (cleaned.length >= 2) {
        const docs = await DocumentModel.findForCustomerSearch(customerId, { query: cleaned });
        if (docs.length > 0) {
          return {
            intent: 'DOCUMENT_REQUEST',
            confidence: 0.85,
            category: docs[0].category,
            subType: docs[0].sub_type || docs[0].document_name,
            matchedDocument: docs[0]
          };
        }
      }
    }

    // 4. Check service FAQ / info match
    const services = await ServiceModel.findAll({ status: 'Active' });
    for (const svc of services) {
      if (lower.includes(svc.service_name.toLowerCase())) {
        return {
          intent: 'SERVICE_INFO',
          confidence: 0.9,
          service: svc
        };
      }
    }

    // 5. Optional OpenAI fallback if API key is configured
    if (env.openai.apiKey) {
      try {
        const aiResult = await this.classifyWithOpenAI(text, services);
        if (aiResult) return aiResult;
      } catch (_err) {
        // Fall through to low-confidence response
      }
    }

    return {
      intent: 'UNKNOWN',
      confidence: 0.35
    };
  },

  async classifyWithOpenAI(text, services) {
    const serviceNames = services.map((s) => s.service_name).join(', ');
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.openai.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: env.openai.model,
        temperature: 0,
        messages: [
          {
            role: 'system',
            content: `Classify the customer WhatsApp message into JSON: {"intent":"DOCUMENT_REQUEST|SERVICE_INFO|HUMAN_SUPPORT|UNKNOWN","confidence":0.0-1.0,"subType":"optional doc name","serviceName":"optional from [${serviceNames}]"}.`
          },
          { role: 'user', content: text }
        ]
      })
    });

    if (!response.ok) return null;
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    return JSON.parse(content);
  }
};

module.exports = AiSearchService;
