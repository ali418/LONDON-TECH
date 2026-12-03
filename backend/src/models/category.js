const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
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
    image_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
      allowNull: true,
      defaultValue: null,
    },
  }, {
    tableName: 'categories',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    paranoid: true,
    deletedAt: 'deleted_at',
  });

  Category.associate = () => {
    // Self-referential: a category can have many sub-categories
    Category.hasMany(Category, {
      as: 'subCategories',
      foreignKey: 'parent_id',
    });
    // A sub-category belongs to a parent category
    Category.belongsTo(Category, {
      as: 'parent',
      foreignKey: 'parent_id',
    });
  };

  return Category;
};