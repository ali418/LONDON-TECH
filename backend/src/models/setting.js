module.exports = (sequelize, DataTypes) => {
  const Setting = sequelize.define('Setting', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    store_name: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'My Store',
    },
    currency_code: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'UGX',
    },
    currency_symbol: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'UGX',
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    postal_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    website: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    tax_rate: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0,
    },
    logo_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    language: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'ar',
    },
    // Invoice settings
    invoice_prefix: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'INV',
    },
    invoice_suffix: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: '',
    },
    invoice_next_number: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1001,
    },
    invoice_show_logo: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    invoice_show_tax_number: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    invoice_show_signature: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    invoice_footer_text: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: 'Thank you for your business!',
    },
    invoice_terms_and_conditions: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: 'All sales are final. Returns accepted within 30 days with receipt.',
    },
    // Receipt settings
    receipt_show_logo: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    receipt_show_tax_details: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true,
    },
    receipt_print_automatically: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    receipt_footer_text: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: 'Thank you for shopping with us!',
    },
    // USD to UGX Exchange Rate settings
    usd_exchange_rate: {
      type: DataTypes.DECIMAL(14, 4),
      allowNull: true,
    },
    previous_usd_rate: {
      type: DataTypes.DECIMAL(14, 4),
      allowNull: true,
    },
    rate_updated_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    rate_history: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'settings',
    timestamps: true,
    underscored: true,
  });

  return Setting;
};