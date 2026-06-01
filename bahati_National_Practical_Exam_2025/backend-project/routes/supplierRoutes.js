const express = require('express');
const router = express.Router();
const { createSupplier, getSuppliers, getSupplier } = require('../controllers/supplierController');
const { supplierValidation } = require('../utils/validators');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, supplierValidation, createSupplier)
  .get(protect, getSuppliers);

router.route('/:id')
  .get(protect, getSupplier);

module.exports = router;
