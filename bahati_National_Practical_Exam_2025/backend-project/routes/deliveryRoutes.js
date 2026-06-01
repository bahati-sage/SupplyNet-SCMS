const express = require('express');
const router = express.Router();
const { createDelivery, getDeliveries, getDelivery, updateDelivery, deleteDelivery } = require('../controllers/deliveryController');
const { deliveryValidation } = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, deliveryValidation, createDelivery)
  .get(protect, getDeliveries);

router.route('/:id')
  .get(protect, getDelivery)
  .put(protect, updateDelivery)
  .delete(protect, deleteDelivery);

module.exports = router;
