const ServiceModel = require('../models/serviceModel');
const NotificationService = require('../services/notificationService');

const ServiceController = {
  async list(req, res, next) {
    try {
      const services = await ServiceModel.findAll({ status: req.query.status });
      res.json({ success: true, count: services.length, data: services });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const service = await ServiceModel.findById(req.params.id);
      if (!service) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      return res.json({ success: true, data: service });
    } catch (err) {
      return next(err);
    }
  },

  async create(req, res, next) {
    try {
      const service = await ServiceModel.create(req.body);
      res.status(201).json({ success: true, data: service });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        err.statusCode = 409;
        err.message = 'Service with this name already exists';
      }
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await ServiceModel.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }

      const updated = await ServiceModel.update(req.params.id, req.body);
      if (updated && req.body.status && existing.status !== updated.status) {
        NotificationService.notifyServiceStatusChange(updated, existing.status).catch(() => {});
      }

      return res.json({ success: true, data: updated });
    } catch (err) {
      return next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await ServiceModel.remove(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Service not found' });
      }
      return res.json({ success: true, message: 'Service deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = ServiceController;
