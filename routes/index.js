const express = require('express');
const authRoutes = require('./authRoutes');
const customerRoutes = require('./customerRoutes');
const documentRoutes = require('./documentRoutes');
const serviceRoutes = require('./serviceRoutes');
const chatbotRoutes = require('./chatbotRoutes');
const conversationRoutes = require('./conversationRoutes');
const notificationRoutes = require('./notificationRoutes');
const templateRoutes = require('./templateRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/customers', customerRoutes);
router.use('/documents', documentRoutes);
router.use('/services', serviceRoutes);
router.use('/chatbot', chatbotRoutes);
router.use('/conversations', conversationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/templates', templateRoutes);

module.exports = router;
