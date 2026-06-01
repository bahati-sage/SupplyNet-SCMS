const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: String,
    required: [true, 'Shipment number is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: [true, 'Supplier is required'],
  },
  shipmentDate: {
    type: Date,
    required: [true, 'Shipment date is required'],
  },
  shipmentStatus: {
    type: String,
    enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);
