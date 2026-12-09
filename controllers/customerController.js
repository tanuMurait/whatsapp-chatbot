const CustomerModel = require('../models/customerModel');

const CustomerController = {
  async list(req, res, next) {
    try {
      const customers = await CustomerModel.findAll({
        status: req.query.status,
        search: req.query.search
      });
      res.json({ success: true, count: customers.length, data: customers });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const customer = await CustomerModel.findById(req.params.id);
      if (!customer) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: customer });
    } catch (err) {
      return next(err);
    }
  },

  async getDashboard(req, res, next) {
    try {
      const dashboard = await CustomerModel.getDashboard(req.params.id);
      if (!dashboard) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: dashboard });
    } catch (err) {
      return next(err);
    }
  },

  async create(req, res, next) {
    try {
      const customer = await CustomerModel.create(req.body);
      res.status(201).json({ success: true, data: customer });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        err.statusCode = 409;
        err.message = 'Customer with this mobile number or customer_code already exists';
      }
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const updated = await CustomerModel.update(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, data: updated });
    } catch (err) {
      return next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await CustomerModel.remove(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Customer not found' });
      }
      return res.json({ success: true, message: 'Customer deleted successfully' });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = CustomerController;
