const { validateCountriesQuery, validateNameParam } = require('../middleware/validation');
const express = require('express');
const Country = require('../models/country');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const router = express.Router();


// 1️⃣ GET /countries → filters, sorting & pagination
// ------------------------------
router.get('/', validateCountriesQuery, async (req, res) => {
  const { region, currency, sort } = req.query;

  // Pagination defaults
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  try {
    let where = {};
    if (region) where.region = region;
    if (currency) where.currency_code = currency;

    // Count total records
    const total = await Country.count({ where });

    // Fetch paginated records
    let countries = await Country.findAll({
      where,
      limit,
      offset
    });

    // Sorting (after fetch)
    if (sort === 'gdp_desc') {
      countries.sort((a, b) => (b.estimated_gdp || 0) - (a.estimated_gdp || 0));
    } else if (sort === 'gdp_asc') {
      countries.sort((a, b) => (a.estimated_gdp || 0) - (b.estimated_gdp || 0));
    }

    res.json({
      page,
      limit,
      total,
      total_pages: Math.ceil(total / limit),
      data: countries
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
// ------------------------------
// 2️⃣ GET /countries/:name → Get a country by name
// ------------------------------
router.get('/:name', validateNameParam, async (req, res) => {
  try {
    const { name } = req.params;
    const country = await Country.findOne({ where: { name } });
    if (!country) return res.status(404).json({ error: 'Country not found' });
    res.json(country);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ------------------------------
// 3️⃣ DELETE /countries/:name → Delete a country by name
// ------------------------------
router.delete('/:name', validateNameParam, async (req, res) => {
  try {
    const { name } = req.params;
    const deleted = await Country.destroy({ where: { name } });
    if (!deleted) return res.status(404).json({ error: 'Country not found' });
    res.json({ message: `Country '${name}' deleted successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ------------------------------
// 4️⃣ POST /countries/refresh → Fetch countries & exchange rates, save to DB
// ------------------------------
router.post('/refresh', async (req, res) => {
  try {
    const countryResponse = await axios.get(
      'https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies'
    );
    const countriesData = countryResponse.data;

    const exchangeResponse = await axios.get('https://open.er-api.com/v6/latest/USD');
    const rates = exchangeResponse.data.rates;

    const now = new Date();
    for (const c of countriesData) {
      const currency = c.currencies && c.currencies.length ? c.currencies[0].code : null;
      const exchangeRate = currency && rates[currency] ? rates[currency] : null;
      const randomMultiplier = Math.floor(Math.random() * (2000 - 1000 + 1) + 1000);
      const estimatedGdp = exchangeRate ? (c.population * randomMultiplier) / exchangeRate : 0;

      await Country.upsert({
        name: c.name,
        capital: c.capital || null,
        region: c.region || null,
        population: c.population || 0,
        currency_code: currency,
        exchange_rate: exchangeRate,
        estimated_gdp: estimatedGdp,
        flag_url: c.flag || null,
        last_refreshed_at: now
      });
    }

    // Generate summary image
    const cacheDir = path.join(__dirname, '../cache');
    if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir);
    const imagePath = path.join(cacheDir, 'summary.png');
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = '#000000';
    ctx.font = '24px Arial';
    ctx.fillText(`Total countries: ${countriesData.length}`, 50, 50);

    const top5 = countriesData
      .map(c => {
        const currency = c.currencies && c.currencies.length ? c.currencies[0].code : null;
        const exchangeRate = currency && rates[currency] ? rates[currency] : null;
        const randomMultiplier = Math.floor(Math.random() * (2000 - 1000 + 1) + 1000);
        const estimatedGdp = exchangeRate ? (c.population * randomMultiplier) / exchangeRate : 0;
        return { name: c.name, estimatedGdp };
      })
      .sort((a, b) => b.estimatedGdp - a.estimatedGdp)
      .slice(0, 5);

    top5.forEach((c, i) => {
      ctx.fillText(`${i + 1}. ${c.name} - ${Math.round(c.estimatedGdp)}`, 50, 100 + i * 30);
    });
    ctx.fillText(`Last refreshed: ${now.toISOString()}`, 50, 300);

    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(imagePath, buffer);

    res.json({ message: 'Countries refreshed successfully', total: countriesData.length });
  } catch (error) {
    console.error(error);
    res.status(503).json({ error: 'External data source unavailable', details: error.message });
  }
});

// ------------------------------
// 5️⃣ GET /status → Show total countries & last refresh
// ------------------------------
router.get('/status', async (req, res) => {
  try {
    const totalCountries = await Country.count();
    const lastCountry = await Country.findOne({
      order: [['last_refreshed_at', 'DESC']]
    });
    const lastRefreshedAt = lastCountry ? lastCountry.last_refreshed_at : null;

    res.json({
      total_countries: totalCountries,
      last_refreshed_at: lastRefreshedAt
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ------------------------------
// 6️⃣ GET /countries/image → Serve summary image
// ------------------------------
router.get('/image', (req, res) => {
  try {
    const imagePath = path.join(__dirname, '../cache/summary.png');
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: 'Summary image not found' });
    }
    res.sendFile(imagePath);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;