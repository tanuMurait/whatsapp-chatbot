const TemplateModel = require('../models/templateModel');

const TemplateController = {
  async list(_req, res, next) {
    try {
      const templates = await TemplateModel.findAll();
      res.json({ success: true, count: templates.length, data: templates });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const template = await TemplateModel.findById(req.params.id);
      if (!template) {
        return res.status(404).json({ success: false, message: 'Template not found' });
      }
      return res.json({ success: true, data: template });
    } catch (err) {
      return next(err);
    }
  },

  async create(req, res, next) {
    try {
      const template = await TemplateModel.create(req.body);
      res.status(201).json({ success: true, data: template });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        err.statusCode = 409;
        err.message = 'Template with this name already exists';
      }
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const updated = await TemplateModel.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Template not found' });
      }
      return res.json({ success: true, data: updated });
    } catch (err) {
      return next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await TemplateModel.remove(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Template not found' });
      }
      return res.json({ success: true, message: 'Template deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = TemplateController;
