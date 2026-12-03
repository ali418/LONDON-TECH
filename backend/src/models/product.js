const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
    // Define field mappings for all columns to ensure consistency
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        isDecimal: true,
        min: 0,
      },
    },
    // Cost price (added to support cost tracking)
    cost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        isDecimal: true,
        min: 0,
      },
    },
    // Baseline USD equivalents (to adjust UGX prices cleanly on daily rate changes)
    price_usd: {
      type: DataTypes.DECIMAL(12, 4),
      allowNull: true,
    },
    cost_usd: {
      type: DataTypes.DECIMAL(12, 4),
      allowNull: true,
    },

    // Using fields that exist in the actual database schema
    stock: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    image_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    barcode: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    is_generated_barcode: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    // Additional fields from the database schema
    name_ar: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description_ar: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    serial_number: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    unit_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    // Online visibility flag
    is_online: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Hide price from online store
    hide_price: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    // Additional product images
    image2: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    image3: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // Technical specifications
    cpu: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    ram: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    storage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    screen: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    gpu: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    os: {
      type: DataTypes.STRING,
      allowNull: true,
    }
  }, {
    tableName: 'products',
    timestamps: true,
    paranoid: false, // Disable soft delete as deleted_at column doesn't exist
    underscored: true, // Use snake_case for column names in the database
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  Product.associate = (models) => {
    // No category association - using category as a string field
    // instead of a foreign key relationship

    // A product has many inventory records
    Product.hasMany(models.Inventory, {
      foreignKey: 'product_id',
      as: 'inventoryItems',
    });

    // A product can be in many sales (through SaleItem)
    Product.hasMany(models.SaleItem, {
      foreignKey: 'product_id',
      as: 'saleItems',
    });
  };

  return Product;
};