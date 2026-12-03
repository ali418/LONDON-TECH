'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('categories', 'parent_id', {
      type: Sequelize.UUID,
      allowNull: true,
      defaultValue: null,
      references: {
        model: 'categories',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex('categories', ['parent_id'], {
      name: 'categories_parent_id_idx',
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeIndex('categories', 'categories_parent_id_idx');
    await queryInterface.removeColumn('categories', 'parent_id');
  },
};
