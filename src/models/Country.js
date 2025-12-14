const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const Country = sequelize.define('Country', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  capital: { type: DataTypes.STRING, allowNull: true },
  region: { type: DataTypes.STRING, allowNull: true },
  population: { type: DataTypes.BIGINT, allowNull: false },
  currency_code: { type: DataTypes.STRING(10), allowNull: true },
  exchange_rate: { type: DataTypes.DECIMAL(30,6), allowNull: true },
  estimated_gdp: { type: DataTypes.DECIMAL(30,2), allowNull: true },
  flag_url: { type: DataTypes.STRING(500), allowNull: true },
  last_refreshed_at: { type: DataTypes.DATE, allowNull: true }
}, {
  tableName: 'countries'
});

module.exports = Country;