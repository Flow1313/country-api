require('dotenv').config();
const express = require('express');
const syncDb = require('./utils/dbSync');


const app = express();
app.use(express.json());

const countriesRouter = require('./routes/countries');
app.use('/countries', countriesRouter);

// Test route
app.get('/', (req, res) => res.json({ ok: true }));

async function startServer() {
  await syncDb();
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`🚀 Server running on port ${port}`));
}

startServer();

module.exports = app;