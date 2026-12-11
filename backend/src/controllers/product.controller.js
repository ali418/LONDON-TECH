const { Product, Inventory, Setting, sequelize } = require('../models');

const roundToStep = (value, step = 1) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const s = Number(step);
  if (!Number.isFinite(s) || s <= 1) return Math.round(num);
  return Math.round(num / s) * s;
};

const parseRateHistory = (raw) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getProductStockQty = (product) => {
  if (Array.isArray(product.inventoryItems) && product.inventoryItems.length > 0) {
    return product.inventoryItems.reduce((sum, inv) => sum + (parseInt(inv.quantity, 10) || 0), 0);
  }
  return parseInt(product.stock, 10) || 0;
};

const syncUsdBaseline = async (payload, existingProduct = null) => {
  try {
    const settings = await Setting.findOne();
    const rate = settings?.usd_exchange_rate ? Number(settings.usd_exchange_rate) : 0;
    if (!(rate > 0)) return;

    if (payload.price !== undefined && payload.price !== null && payload.price_usd === undefined) {
      const p = Number(payload.price);
      if (Number.isFinite(p) && p >= 0) {
        payload.price_usd = Number((p / rate).toFixed(4));
      }
    }
    if (payload.cost !== undefined && payload.cost !== null && payload.cost !== '' && payload.cost_usd === undefined) {
      const c = Number(payload.cost);
      if (Number.isFinite(c) && c >= 0) {
        payload.cost_usd = Number((c / rate).toFixed(4));
      }
    } else if (existingProduct && payload.cost === null) {
      payload.cost_usd = null;
    }
  } catch (err) {
    console.warn('Warning: failed to sync USD baseline:', err.message || err);
  }
};

/**
 * Get all products
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getAllProducts = async (req, res, next) => {
  try {
    const { q, search, barcode, is_online } = req.query;
    const { Op } = require('sequelize');

    const where = {};

    const query = (q || search || '').trim();
    if (query) {
      // Search by name/description (English/Arabic) case-insensitive
      where[Op.or] = [
        { name: { [Op.iLike || Op.like]: `%${query}%` } },
        { description: { [Op.iLike || Op.like]: `%${query}%` } },
        { name_ar: { [Op.iLike || Op.like]: `%${query}%` } },
        { description_ar: { [Op.iLike || Op.like]: `%${query}%` } },
      ];
    }

    if (barcode) {
      where.barcode = barcode;
    }

    if (typeof is_online !== 'undefined') {
      // Accept true/false or 1/0
      const normalized = String(is_online).toLowerCase();
      where.is_online = normalized === 'true' || normalized === '1';
    }

    const products = await Product.findAll({
      where,
      include: [{ model: Inventory, as: 'inventoryItems', attributes: ['id', 'quantity'] }],
    });

    const syncedProducts = products.map((p) => {
      const json = p.toJSON();
      if (Array.isArray(json.inventoryItems) && json.inventoryItems.length > 0) {
        json.stock = json.inventoryItems.reduce((sum, inv) => sum + (parseInt(inv.quantity, 10) || 0), 0);
      }
      delete json.inventoryItems;
      return json;
    });

    return res.status(200).json({
      success: true,
      count: syncedProducts.length,
      data: syncedProducts,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    next(error);
  }
};

/**
 * Get product by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Inventory, as: 'inventoryItems', attributes: ['id', 'quantity'] }],
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const json = product.toJSON();
    if (Array.isArray(json.inventoryItems) && json.inventoryItems.length > 0) {
      json.stock = json.inventoryItems.reduce((sum, inv) => sum + (parseInt(inv.quantity, 10) || 0), 0);
    }
    delete json.inventoryItems;

    return res.status(200).json({
      success: true,
      data: json,
    });
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    next(error);
  }
};

/**
 * Create a new product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.createProduct = async (req, res, next) => {
  try {
    // Note: Category is now a string field in the products table, not a relation
    // No need to check if category exists as it's just a string value now

    // Make sure is_generated_barcode is properly set
    if (req.body.barcode && req.body.is_generated_barcode === undefined) {
      req.body.is_generated_barcode = false;
    }

    await syncUsdBaseline(req.body);

    const product = await Product.create(req.body);

    // Ensure an Inventory row exists for this product
    try {
      const initialQty = req.body.stock !== undefined && req.body.stock !== null
        ? Math.max(0, parseInt(req.body.stock, 10) || 0)
        : 0;
      const minStockLevel = req.body.minStock ? Math.max(0, parseInt(req.body.minStock, 10) || 0) : 0;
      await Inventory.create({
        productId: product.id,
        quantity: initialQty,
        minStockLevel,
      });
    } catch (invErr) {
      console.warn('Warning: failed to create initial inventory on createProduct:', invErr.message || invErr);
    }

    return res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // If barcode is being changed, validate uniqueness
    try {
      if (req.body.barcode && req.body.barcode !== product.barcode) {
        const existing = await Product.findOne({ where: { barcode: req.body.barcode } });
        if (existing && String(existing.id) !== String(product.id)) {
          return res.status(409).json({
            success: false,
            message: 'Ø§Ù„Ø¨Ø§Ø±ÙƒÙˆØ¯ Ù…ÙˆØ¬ÙˆØ¯ Ø¨Ø§Ù„ÙØ¹Ù„ Ù„Ù…Ù†ØªØ¬ Ø¢Ø®Ø±. Ø±Ø¬Ø§Ø¡Ù‹ Ø§Ø³ØªØ®Ø¯Ù… Ø¨Ø§Ø±ÙƒÙˆØ¯ Ù…Ø®ØªÙ„Ù.',
          });
        }
      }
    } catch (uniqErr) {
      // continue to update if uniqueness check fails unexpectedly
      console.warn('Barcode uniqueness check failed:', uniqErr.message || uniqErr);
    }

    // Note: Category is now a string field in the products table, not a relation
    // No need to check if category exists as it's just a string value now

    // Make sure is_generated_barcode is properly set
    if (req.body.barcode !== undefined) {
      // If barcode is being updated but is_generated_barcode is not specified
      if (req.body.is_generated_barcode === undefined) {
        // Keep existing is_generated_barcode value if barcode hasn't changed
        if (req.body.barcode === product.barcode) {
          req.body.is_generated_barcode = product.is_generated_barcode;
        } else {
          // Default to false for manually changed barcodes
          req.body.is_generated_barcode = false;
        }
      }
    }

    await syncUsdBaseline(req.body, product);

    await product.update(req.body);

    // â”€â”€â”€ Sync inventory â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // If the request includes a stock / quantity value, upsert the inventory record
    const incomingStock = req.body.stock;
    if (incomingStock !== undefined && incomingStock !== null) {
      try {
        const qty = parseInt(incomingStock, 10);
        if (!isNaN(qty) && qty >= 0) {
          const existingInv = await Inventory.findOne({ where: { productId: product.id } });
          if (existingInv) {
            await existingInv.update({ quantity: qty });
          } else {
            const minStockLevel = req.body.minStock ? parseInt(req.body.minStock, 10) : 0;
            await Inventory.create({
              productId: product.id,
              quantity: qty,
              minStockLevel: isNaN(minStockLevel) ? 0 : minStockLevel,
            });
          }
        }
      } catch (invErr) {
        // Log but don't block the product update response
        console.error('Warning: failed to sync inventory on product update:', invErr.message || invErr);
      }
    }
    // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    // Get updated product (category is now a string field)
    product = await Product.findByPk(req.params.id);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a product
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Attempt delete and handle FK constraint errors gracefully
    try {
      await product.destroy();
    } catch (err) {
      // Handle FK constraint violation (e.g., product referenced by sales)
      if (err?.name === 'SequelizeForeignKeyConstraintError' || err?.original?.code === '23503') {
        return res.status(409).json({
          success: false,
          message: 'Ù…Ø§ Ø¨Ù‚Ø¯Ø± Ø£Ø­Ø°Ù Ø§Ù„Ù…Ù†ØªØ¬ Ù„Ø£Ù†Ù‡ Ù…Ø±ØªØ¨Ø· Ø¨Ø³Ø¬Ù„Ø§Øª Ø£Ø®Ø±Ù‰ (Ù…Ø«Ù„ Ø§Ù„Ù…Ø¨ÙŠØ¹Ø§Øª). Ø±Ø¬Ø§Ø¡Ù‹ Ø§Ø­Ø°Ù/Ø­Ø¯Ù‘Ø« Ø§Ù„Ø³Ø¬Ù„Ø§Øª Ø§Ù„Ù…Ø±ØªØ¨Ø·Ø© Ø£ÙˆÙ„Ø§Ù‹ Ø«Ù… Ø­Ø§ÙˆÙ„ Ù…Ù† Ø¬Ø¯ÙŠØ¯.',
        });
      }
      throw err;
    }

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current USD -> UGX exchange rate info, products, and inventory valuation
 * @route GET /api/v1/products/exchange-rate
 */
exports.getExchangeRateInfo = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }

    const products = await Product.findAll({
      include: [{ model: Inventory, as: 'inventoryItems', attributes: ['id', 'quantity'] }],
      order: [['id', 'ASC']],
    });

    let inventoryCostValue = 0;
    let inventorySaleValue = 0;
    let totalStockUnits = 0;

    const productList = products.map((p) => {
      const stockQty = getProductStockQty(p);
      const price = parseFloat(p.price || 0);
      const cost = p.cost !== null && p.cost !== undefined && p.cost !== '' ? parseFloat(p.cost) : null;
      const effectiveCost = cost !== null ? cost : price;

      totalStockUnits += stockQty;
      inventoryCostValue += effectiveCost * stockQty;
      inventorySaleValue += price * stockQty;

      return {
        id: p.id,
        name: p.name,
        name_ar: p.name_ar,
        category: p.category,
        barcode: p.barcode,
        price,
        cost,
        price_usd: p.price_usd !== null && p.price_usd !== undefined ? parseFloat(p.price_usd) : null,
        cost_usd: p.cost_usd !== null && p.cost_usd !== undefined ? parseFloat(p.cost_usd) : null,
        stock: stockQty,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        currentRate: settings.usd_exchange_rate ? parseFloat(settings.usd_exchange_rate) : null,
        previousRate: settings.previous_usd_rate ? parseFloat(settings.previous_usd_rate) : null,
        rateUpdatedAt: settings.rate_updated_at || null,
        rateHistory: parseRateHistory(settings.rate_history),
        productsCount: productList.length,
        totalStockUnits,
        inventoryCostValue,
        inventorySaleValue,
        products: productList,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Recalculate all products' UGX cost & selling prices based on today's USD rate.
 * Does NOT alter completed sales or past invoices.
 * @route POST /api/v1/products/exchange-rate/apply
 */
exports.applyExchangeRate = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const newRate = parseFloat(req.body.newRate);
    const requestedPrevRate = req.body.previousRate !== undefined && req.body.previousRate !== null && req.body.previousRate !== ''
      ? parseFloat(req.body.previousRate)
      : null;
    const roundingStep = req.body.roundingStep ? parseInt(req.body.roundingStep, 10) : 1;
    const overrideBaseline = Boolean(req.body.overrideBaseline);

    if (!Number.isFinite(newRate) || newRate <= 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'يرجى إدخال سعر دولار صحيح أكبر من صفر',
      });
    }

    let settings = await Setting.findOne({ transaction });
    if (!settings) {
      settings = await Setting.create({}, { transaction });
    }

    const savedRate = settings.usd_exchange_rate ? parseFloat(settings.usd_exchange_rate) : null;
    const baseRate = (requestedPrevRate && Number.isFinite(requestedPrevRate) && requestedPrevRate > 0)
      ? requestedPrevRate
      : savedRate;

    if (!baseRate || baseRate <= 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'يرجى إدخال سعر الدولار المرجعي السابق لحساب الأسعار الجديدة',
      });
    }

    const products = await Product.findAll({
      include: [{ model: Inventory, as: 'inventoryItems', attributes: ['id', 'quantity'] }],
      transaction,
    });

    let oldInventoryCostValue = 0;
    let oldInventorySaleValue = 0;
    let newInventoryCostValue = 0;
    let newInventorySaleValue = 0;
    let updatedCount = 0;

    for (const product of products) {
      const stockQty = getProductStockQty(product);
      const oldPrice = parseFloat(product.price || 0);
      const hasCost = product.cost !== null && product.cost !== undefined && product.cost !== '';
      const oldCost = hasCost ? parseFloat(product.cost) : null;

      oldInventoryCostValue += (oldCost !== null ? oldCost : oldPrice) * stockQty;
      oldInventorySaleValue += oldPrice * stockQty;

      // Determine stable USD baseline
      const hasSavedPriceUsd = product.price_usd !== null && product.price_usd !== undefined && Number(product.price_usd) > 0;
      const priceUsd = (!overrideBaseline && hasSavedPriceUsd)
        ? parseFloat(product.price_usd)
        : Number((oldPrice / baseRate).toFixed(4));

      const hasSavedCostUsd = product.cost_usd !== null && product.cost_usd !== undefined && Number(product.cost_usd) >= 0;
      let costUsd = null;
      if (oldCost !== null) {
        costUsd = (!overrideBaseline && hasSavedCostUsd)
          ? parseFloat(product.cost_usd)
          : Number((oldCost / baseRate).toFixed(4));
      }

      const newPrice = roundToStep(priceUsd * newRate, roundingStep);
      const newCost = costUsd !== null ? roundToStep(costUsd * newRate, roundingStep) : null;

      await product.update(
        {
          price: newPrice,
          cost: newCost,
          price_usd: priceUsd,
          cost_usd: costUsd,
        },
        { transaction }
      );

      newInventoryCostValue += (newCost !== null ? newCost : newPrice) * stockQty;
      newInventorySaleValue += newPrice * stockQty;
      updatedCount += 1;
    }

    const history = parseRateHistory(settings.rate_history);
    const now = new Date();
    const newEntry = {
      id: Date.now(),
      date: now.toISOString(),
      previousRate: baseRate,
      newRate,
      roundingStep,
      productsUpdated: updatedCount,
      oldInventoryCostValue,
      newInventoryCostValue,
      oldInventorySaleValue,
      newInventorySaleValue,
      changedBy: req.user?.fullName || req.user?.username || 'Admin',
    };
    const updatedHistory = [newEntry, ...history].slice(0, 50);

    await settings.update(
      {
        usd_exchange_rate: newRate,
        previous_usd_rate: baseRate,
        rate_updated_at: now,
        rate_history: JSON.stringify(updatedHistory),
      },
      { transaction }
    );

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: 'تم تحديث أسعار المنتجات وقيمة المخزون بنجاح وفق سعر الدولار الجديد',
      data: {
        currentRate: newRate,
        previousRate: baseRate,
        rateUpdatedAt: now.toISOString(),
        productsUpdated: updatedCount,
        oldInventoryCostValue,
        newInventoryCostValue,
        oldInventorySaleValue,
        newInventorySaleValue,
        rateHistory: updatedHistory,
      },
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};
