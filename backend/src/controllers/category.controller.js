const { Category, Product, Sequelize } = require('../models');

/**
 * Get all categories (root only, with sub-categories nested)
 */
exports.getAllCategories = async (req, res, next) => {
  try {
    // Fetch root categories only (no parent) with their sub-categories
    const categories = await Category.findAll({
      where: { parent_id: null },
      include: [
        {
          model: Category,
          as: 'subCategories',
          where: { is_active: true },
          required: false,
        },
      ],
    });

    // Build product-count map for all category names at once
    const allNames = [];
    categories.forEach((c) => {
      allNames.push(c.name);
      (c.subCategories || []).forEach((s) => allNames.push(s.name));
    });

    let countsMap = new Map();
    if (allNames.length > 0) {
      const counts = await Product.findAll({
        attributes: [
          'category',
          [Sequelize.fn('COUNT', Sequelize.col('category')), 'count'],
        ],
        where: { category: allNames },
        group: ['category'],
      });
      counts.forEach((row) => {
        const data = row.get({ plain: true });
        countsMap.set(data.category, parseInt(data.count, 10));
      });
    }

    const mapCategory = (cat) => {
      const plain = cat.get({ plain: true });
      return {
        ...plain,
        productsCount: countsMap.get(plain.name) || 0,
        subCategories: (plain.subCategories || []).map((sub) => ({
          ...sub,
          productsCount: countsMap.get(sub.name) || 0,
        })),
      };
    };

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories.map(mapCategory),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get category by ID (with sub-categories)
 */
exports.getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'subCategories', required: false },
        { model: Category, as: 'parent', required: false },
      ],
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const productsCount = await Product.count({ where: { category: category.name } });
    const data = category.get({ plain: true });

    return res.status(200).json({
      success: true,
      data: { ...data, productsCount },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new category (optionally as a sub-category via parentId)
 */
exports.createCategory = async (req, res, next) => {
  try {
    const body = { ...req.body };
    // Normalize field names
    if (body.is_active === undefined && body.isActive !== undefined) body.is_active = body.isActive;
    if (!body.image_url && body.imageUrl) body.image_url = body.imageUrl;
    // parentId: accept both parentId and parent_id
    if (body.parentId === undefined && body.parent_id !== undefined) body.parentId = body.parent_id;

    // Validate parentId if provided
    if (body.parentId) {
      const parent = await Category.findByPk(body.parentId);
      if (!parent) {
        return res.status(400).json({ success: false, message: 'Parent category not found' });
      }
      // Prevent nesting more than one level (sub-category cannot be a parent)
      if (parent.parentId) {
        return res.status(400).json({ success: false, message: 'Cannot create sub-category of a sub-category' });
      }
    }

    const category = await Category.create(body);

    return res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a category
 */
exports.updateCategory = async (req, res, next) => {
  try {
    let category = await Category.findByPk(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const body = { ...req.body };
    if (body.is_active === undefined && body.isActive !== undefined) body.is_active = body.isActive;
    if (!body.image_url && body.imageUrl) body.image_url = body.imageUrl;
    if (body.parentId === undefined && body.parent_id !== undefined) body.parentId = body.parent_id;

    // Validate parentId if being changed
    if (body.parentId !== undefined && body.parentId) {
      if (body.parentId === req.params.id) {
        return res.status(400).json({ success: false, message: 'A category cannot be its own parent' });
      }
      const parent = await Category.findByPk(body.parentId);
      if (!parent) {
        return res.status(400).json({ success: false, message: 'Parent category not found' });
      }
      if (parent.parentId) {
        return res.status(400).json({ success: false, message: 'Cannot nest more than one level deep' });
      }
    }

    await category.update(body);
    category = await Category.findByPk(req.params.id, {
      include: [{ model: Category, as: 'subCategories', required: false }],
    });

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a category
 */
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [{ model: Category, as: 'subCategories', required: false }],
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Block deletion if category has sub-categories
    if (category.subCategories && category.subCategories.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a category that has sub-categories. Delete sub-categories first.',
      });
    }

    // Block deletion if category has products
    const productCount = await Product.count({ where: { category: category.name } });
    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with associated products',
      });
    }

    await category.destroy();

    return res.status(200).json({
      success: true,
      data: {},
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};