const sequelize = require('../config/database');
const Country = require('../models/country');
const RefreshStatus = require('../models/refreshStatus');

async function syncDb() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Sync tables (create if not exist)
    await Country.sync();
    await RefreshStatus.sync();

    // Ensure refresh_status row exists
    await RefreshStatus.upsert({ id: 1, total_countries: 0, last_refreshed_at: null });

    console.log('✅ Tables synced successfully.');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
}

module.exports = syncDb;