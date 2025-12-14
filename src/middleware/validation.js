function validateCountriesQuery(req, res, next) {
  const allowedFilters = ['region', 'currency', 'sort', 'page', 'limit'];
  const allowedSortValues = ['gdp_asc', 'gdp_desc'];

  // 1️⃣ Reject unknown query parameters
  for (const key of Object.keys(req.query)) {
    if (!allowedFilters.includes(key)) {
      return res.status(400).json({
        error: `Invalid query parameter: "${key}". Allowed: ${allowedFilters.join(', ')}`
      });
    }
  }

  // 2️⃣ Validate region
  if (req.query.region && req.query.region.trim() === '') {
    return res.status(400).json({ error: 'Region cannot be empty.' });
  }

  // 3️⃣ Validate currency
  if (req.query.currency && req.query.currency.trim() === '') {
    return res.status(400).json({ error: 'Currency cannot be empty.' });
  }

  // 4️⃣ Validate sort
  if (req.query.sort && !allowedSortValues.includes(req.query.sort)) {
    return res.status(400).json({
      error: `Invalid sort value. Allowed: ${allowedSortValues.join(', ')}`
    });
  }

  // 5️⃣ Validate page
  if (req.query.page) {
    const page = Number(req.query.page);
    if (isNaN(page) || page < 1) {
      return res.status(400).json({
        error: 'Page must be a positive number.'
      });
    }
  }

  // 6️⃣ Validate limit
  if (req.query.limit) {
    const limit = Number(req.query.limit);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        error: 'Limit must be a number between 1 and 100.'
      });
    }
  }

  next();
}

function validateNameParam(req, res, next) {
  const { name } = req.params;

  if (!name || name.trim() === '') {
    return res.status(400).json({
      error: 'Validation failed',
      details: { name: 'Name parameter is required' }
    });
  }

  next();
}

module.exports = {
  validateCountriesQuery,
  validateNameParam
};