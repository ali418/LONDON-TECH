const { Setting } = require('../models');

// Get settings (single row, create default if not exists)
exports.getSettings = async (req, res, next) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

// Update settings (upsert behavior)
exports.updateSettings = async (req, res, next) => {
  try {
    // Sanitize: convert empty strings to null for nullable fields,
    // and coerce booleans / numbers correctly
    const sanitized = {};
    for (const [k, v] of Object.entries(req.body)) {
      if (v === '' || v === undefined) {
        // Keep null for optional string fields (avoids validation errors on empty email etc.)
        sanitized[k] = null;
      } else if (typeof v === 'string' && ['true', 'false'].includes(v.toLowerCase())) {
        sanitized[k] = v.toLowerCase() === 'true';
      } else {
        sanitized[k] = v;
      }
    }

    // Specifically handle email: if empty/null skip validation by setting null
    if (!sanitized.email) sanitized.email = null;

    // Coerce numeric fields
    if (sanitized.tax_rate !== null && sanitized.tax_rate !== undefined) {
      sanitized.tax_rate = parseFloat(sanitized.tax_rate) || 0;
    }
    if (sanitized.invoice_next_number !== null && sanitized.invoice_next_number !== undefined) {
      sanitized.invoice_next_number = parseInt(sanitized.invoice_next_number) || 1001;
    }

    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create(sanitized);
    } else {
      await settings.update(sanitized);
    }
    // Reload to get fresh data
    await settings.reload();
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    console.error('Error updating settings:', error);
    next(error);
  }
};