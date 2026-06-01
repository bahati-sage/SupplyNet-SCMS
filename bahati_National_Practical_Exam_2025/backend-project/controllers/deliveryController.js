const Delivery = require('../models/Delivery');
const Shipment = require('../models/Shipment');

const createDelivery = async (req, res, next) => {
  try {
    const existing = await Delivery.findOne({ deliveryCode: req.body.deliveryCode });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Delivery code already exists' });
    }

    const shipment = await Shipment.findById(req.body.shipment);
    if (!shipment) {
      return res.status(404).json({ success: false, message: 'Shipment not found' });
    }

    const deliveryDate = new Date(req.body.deliveryDate);
    const shipmentDate = new Date(shipment.shipmentDate);

    if (deliveryDate > new Date()) {
      return res.status(400).json({ success: false, message: 'Delivery date cannot be in the future' });
    }

    if (deliveryDate < shipmentDate) {
      return res.status(400).json({
        success: false,
        message: 'Delivery date cannot be before shipment date',
      });
    }

    if (shipment.shipmentStatus === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot add delivery to a cancelled shipment',
      });
    }

    const delivery = await Delivery.create(req.body);
    const populated = await Delivery.findById(delivery._id)
      .populate({
        path: 'shipment',
        populate: { path: 'supplier', select: 'supplierName supplierCode' },
      });

    if (shipment.shipmentStatus === 'Pending') {
      shipment.shipmentStatus = 'In Transit';
      await shipment.save();
    }

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

const getDeliveries = async (req, res, next) => {
  try {
    const { search, status } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { deliveryCode: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) {
      query.deliveryStatus = status;
    }
    const deliveries = await Delivery.find(query)
      .populate({
        path: 'shipment',
        populate: { path: 'supplier', select: 'supplierName supplierCode' },
      })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: deliveries });
  } catch (error) {
    next(error);
  }
};

const getDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate({
        path: 'shipment',
        populate: { path: 'supplier', select: 'supplierName supplierCode' },
      });
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

const updateDelivery = async (req, res, next) => {
  try {
    if (req.body.deliveryDate) {
      const deliveryDate = new Date(req.body.deliveryDate);
      if (deliveryDate > new Date()) {
        return res.status(400).json({ success: false, message: 'Delivery date cannot be in the future' });
      }
    }

    const delivery = await Delivery.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate({
      path: 'shipment',
      populate: { path: 'supplier', select: 'supplierName supplierCode' },
    });

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    if (req.body.deliveryStatus === 'Delivered') {
      const shipmentDeliveries = await Delivery.find({ shipment: delivery.shipment._id });
      const allDelivered = shipmentDeliveries.every(d => d.deliveryStatus === 'Delivered');
      if (allDelivered) {
        await Shipment.findByIdAndUpdate(delivery.shipment._id, { shipmentStatus: 'Delivered' });
      }
    }

    res.json({ success: true, data: delivery });
  } catch (error) {
    next(error);
  }
};

const deleteDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findByIdAndDelete(req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }
    res.json({ success: true, message: 'Delivery deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDelivery, getDeliveries, getDelivery, updateDelivery, deleteDelivery };
