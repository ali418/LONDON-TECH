'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableDescription = await queryInterface.describeTable('products');

    const addIfMissing = async (col, definition) => {
      if (!tableDescription[col]) {
        await queryInterface.addColumn('products', col, definition);
      }
    };

    await addIfMissing('image2',      { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('image3',      { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('hide_price',  { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
    await addIfMissing('cpu',         { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('ram',         { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('storage',     { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('screen',      { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('gpu',         { type: Sequelize.STRING,  allowNull: true });
    await addIfMissing('os',          { type: Sequelize.STRING,  allowNull: true });
  },

  down: async (queryInterface) => {
    for (const col of ['image2', 'image3', 'hide_price', 'cpu', 'ram', 'storage', 'screen', 'gpu', 'os']) {
      try { await queryInterface.removeColumn('products', col); } catch (_) {}
    }
  }
};
