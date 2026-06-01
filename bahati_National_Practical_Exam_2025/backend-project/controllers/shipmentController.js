const Shipment = require('../models/Shipment');
const Delivery = require('../models/Delivery');

const createShipment = async (req, res, next) => {
  try {
    const existing = await Shipment.findOne({ shipmentNumber: req.body.shipmentNumber });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Shipment number already exists' });
    }

    const shipmentDate = new Date(req.body.shipmentDate);
    if (shipmentDate > new Date()) {
      return res.status(400).json({ success: false, message: 'Shipment date cannot be in the future' });
    }

    const shipment = await Shipment.create(req.body);
    const populated = await Shipment.findById(shipment._id).populate('supplier', 'supplierName supplierCode');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

const getShipments = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { shipmentNumber: { $regex: search, $options: 'i' } },
        { destination: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) {
      query.shipmentStatus = status;
    }
    const shipments = await Shipment.find(query)
      .populate('supplier', 'supplierName supplierCode')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: shipments });
  } catch (error) {
    next(error);
  }
};

const getShipment = async (req, res, next) => {
  try {
    const shipment = await Shipment.findById(req.params.id)
      .populate('supplier', 'supplierName supplierCode');
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

const updateShipment = async (req, res, next) => {
  try {
    if (req.body.shipmentDate) {
      const shipmentDate = new Date(req.body.shipmentDate);
      if (shipmentDate > new Date()) {
        return res.status(400).json({ success: false, message: 'Shipment date cannot be in the future' });
      }
    }

    const shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('supplier', 'supplierName supplierCode');

    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    if (req.body.shipmentStatus === 'Delivered') {
      await Delivery.updateMany(
        { shipment: shipment._id, deliveryStatus: { $ne: 'Delivered' } },
        { deliveryStatus: 'Delivered' }
      );
    }

    res.json({ success: true, data: shipment });
  } catch (error) {
    next(error);
  }
};

const deleteShipment = async (req, res, next) => {
  try {
    const deliveryCount = await Delivery.countDocuments({ shipment: req.params.id });
    if (deliveryCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete shipment with existing deliveries. Remove deliveries first.',
      });
    }

    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }
    res.json({ success: true, message: 'Shipment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createShipment, getShipments, getShipment, updateShipment, deleteShipment };
