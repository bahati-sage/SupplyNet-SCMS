const express = require('express');
const router = express.Router();
const { createShipment, getShipments, getShipment, updateShipment, deleteShipment } = require('../controllers/shipmentController');
const { shipmentValidation } = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, shipmentValidation, createShipment)
  .get(protect, getShipments);

router.route('/:id')
  .get(protect, getShipment)
  .put(protect, updateShipment)
  .delete(protect, deleteShipment);

module.exports = router;
