const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');

const PdfExtractorService = {
  async extractFromFile(filePath) {
    try {
      const absPath = path.resolve(filePath);
      if (!fs.existsSync(absPath)) {
        return { success: false, text: '', status: 'Failed' };
      }
      const buffer = fs.readFileSync(absPath);
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      await parser.destroy().catch(() => {});

      const cleaned = String(result?.text || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 60000);

      return {
        success: true,
        text: cleaned,
        status: 'Indexed'
      };
    } catch (_err) {
      return {
        success: false,
        text: '',
        status: 'Failed'
      };
    }
  }
};

module.exports = PdfExtractorService;
