const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  supplierCode: {
    type: String,
    required: [true, 'Supplier code is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  supplierName: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  telephone: {
    type: String,
    required: [true, 'Telephone is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Supplier', supplierSchema);
