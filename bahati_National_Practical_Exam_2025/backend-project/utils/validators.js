const { body, validationResult } = require('express-validator');

const rwPhoneRegex = /^(\+2507[2389]\d{7}|07[2389]\d{7})$/;

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

const registerValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'),
  body('username').trim().notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 50 }).withMessage('Username must be 3-50 characters'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors,
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email or username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const supplierValidation = [
  body('supplierCode').trim().notEmpty().withMessage('Supplier code is required')
    .matches(/^[A-Za-z0-9-_]+$/).withMessage('Supplier code can only contain letters, numbers, hyphens, and underscores'),
  body('supplierName').trim().notEmpty().withMessage('Supplier name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Supplier name must be 2-100 characters')
    .matches(/^[A-Za-z\s]+$/).withMessage('Supplier name should contain only letters'),
  body('telephone').trim().notEmpty().withMessage('Telephone is required')
    .matches(rwPhoneRegex).withMessage('Invalid Rwanda phone number (e.g., 078XXXXXXX or +25078XXXXXXX)'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  handleValidationErrors,
];

const shipmentValidation = [
  body('shipmentNumber').trim().notEmpty().withMessage('Shipment number is required')
    .matches(/^[A-Za-z0-9-_]+$/).withMessage('Shipment number can only contain letters, numbers, hyphens, and underscores'),
  body('supplier').isMongoId().withMessage('Valid supplier ID is required'),
  body('shipmentDate').isISO8601().withMessage('Valid shipment date is required')
    .custom((value) => {
      if (new Date(value) > new Date()) {
        throw new Error('Shipment date cannot be in the future');
      }
      return true;
    }),
  body('destination').trim().notEmpty().withMessage('Destination is required')
    .isLength({ min: 3 }).withMessage('Destination must be at least 3 characters'),
  handleValidationErrors,
];

const deliveryValidation = [
  body('deliveryCode').trim().notEmpty().withMessage('Delivery code is required')
    .matches(/^[A-Za-z0-9-_]+$/).withMessage('Delivery code can only contain letters, numbers, hyphens, and underscores'),
  body('shipment').isMongoId().withMessage('Valid shipment ID is required'),
  body('deliveryDate').isISO8601().withMessage('Valid delivery date is required')
    .custom((value, { req }) => {
      const dDate = new Date(value);
      if (dDate > new Date()) {
        throw new Error('Delivery date cannot be in the future');
      }
      return true;
    }),
  body('quantityDelivered').isInt({ min: 1 }).withMessage('Quantity must be a positive integer'),
  handleValidationErrors,
];

module.exports = {
  registerValidation,
  loginValidation,
  supplierValidation,
  shipmentValidation,
  deliveryValidation,
  handleValidationErrors,
};
