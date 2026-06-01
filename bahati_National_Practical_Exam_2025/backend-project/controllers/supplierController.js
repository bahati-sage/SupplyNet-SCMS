const Supplier = require('../models/Supplier');

const createSupplier = async (req, res, next) => {
  try {
    const existing = await Supplier.findOne({
      $or: [{ supplierCode: req.body.supplierCode }, { email: req.body.email }],
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: existing.supplierCode === req.body.supplierCode
          ? 'Supplier code already exists' : 'Email already exists',
      });
    }
    const supplier = await Supplier.create(req.body);
    res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

const getSuppliers = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { supplierName: { $regex: search, $options: 'i' } },
          { supplierCode: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      };
    }
    const suppliers = await Supplier.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: suppliers });
  } catch (error) {
    next(error);
  }
};

const getSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found' });
    }
    res.json({ success: true, data: supplier });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSupplier, getSuppliers, getSupplier };
