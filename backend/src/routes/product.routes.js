const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');
const productController = require('../controllers/product.controller');

/**
 * @route GET /api/v1/products
 * @desc Get all products
 * @access Public
 */
router.get('/', productController.getAllProducts);

/**
 * @route GET /api/v1/products/exchange-rate
 * @desc Get USD/UGX exchange rate info and product valuations
 * @access Private
 */
router.get('/exchange-rate', productController.getExchangeRateInfo);

/**
 * @route POST /api/v1/products/exchange-rate/apply
 * @desc Recalculate all product UGX prices using new USD rate
 * @access Private
 */
router.post(
  '/exchange-rate/apply',
  [
    body('newRate').toFloat().isFloat({ gt: 0 }).withMessage('New USD rate must be greater than 0'),
    body('previousRate').optional({ nullable: true, checkFalsy: true }).toFloat().isFloat({ gt: 0 }),
    body('roundingStep').optional().toInt().isInt({ min: 1 }),
    body('overrideBaseline').optional().isBoolean(),
    validateRequest,
  ],
  productController.applyExchangeRate
);

/**
 * @route GET /api/v1/products/:id
 * @desc Get product by ID
 * @access Public
 */
router.get('/:id', productController.getProductById);

/**
 * @route POST /api/v1/products
 * @desc Create a new product
 * @access Private
 */
router.post(
  '/',
  [
    body('name').isString().notEmpty().withMessage('Product name is required'),
    body('price').toFloat().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('cost').optional().toFloat().isFloat({ min: 0 }).withMessage('Cost must be a non-negative number'),
    body('stock').optional().toInt().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('category').optional().isString().withMessage('Category must be a string'),
    body('description').optional().isString(),
    body('image_url').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Image URL must be a string'),
    body('barcode').optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 50 }).withMessage('Barcode must be a string up to 50 characters'),
    validateRequest,
  ],
  productController.createProduct
);

/**
 * @route PUT /api/v1/products/:id
 * @desc Update a product
 * @access Private
 */
router.put(
  '/:id',
  [
    body('name').optional().isString().notEmpty().withMessage('Product name cannot be empty'),
    body('price').optional().toFloat().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('cost').optional().toFloat().isFloat({ min: 0 }).withMessage('Cost must be a non-negative number'),
    body('stock').optional().toInt().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
    body('category').optional().isString().withMessage('Category must be a string'),
    body('description').optional().isString(),
    body('image_url').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Image URL must be a string'),
    body('barcode').optional({ nullable: true, checkFalsy: true }).isString().isLength({ max: 50 }).withMessage('Barcode must be a string up to 50 characters'),
    validateRequest,
  ],
  productController.updateProduct
);

/**
 * @route DELETE /api/v1/products/:id
 * @desc Delete a product
 * @access Private
 */
router.delete('/:id', productController.deleteProduct);

module.exports = router;