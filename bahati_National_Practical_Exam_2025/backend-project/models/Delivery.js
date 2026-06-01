const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  deliveryCode: {
    type: String,
    required: [true, 'Delivery code is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  shipment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shipment',
    required: [true, 'Shipment is required'],
  },
  deliveryDate: {
    type: Date,
    required: [true, 'Delivery date is required'],
  },
  quantityDelivered: {
    type: Number,
    required: [true, 'Quantity delivered is required'],
    min: [0, 'Quantity cannot be negative'],
  },
  deliveryStatus: {
    type: String,
    enum: ['Pending', 'In Transit', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);
