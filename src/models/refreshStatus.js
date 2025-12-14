const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const RefreshStatus = sequelize.define('RefreshStatus', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  last_refreshed_at: { type: DataTypes.DATE, allowNull: true },
  total_countries: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'refresh_status',
  timestamps: false
});

module.exports = RefreshStatus;