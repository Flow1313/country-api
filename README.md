🌍 Country API

A production‑ready RESTful API that fetches country data from external APIs, caches it in a MySQL database, and exposes powerful query, filtering, sorting, pagination, and image‑generation capabilities.

This project is designed to demonstrate clean backend architecture, API design best practices, and real‑world data handling.

🚀 Features

Fetches country data from REST Countries API

Fetches exchange rates from Open Exchange Rates API

Computes estimated GDP per country

Stores and updates cached data in MySQL (via Sequelize)

Supports filtering, sorting, and pagination

Generates and serves a summary image

Robust validation and error handling

🧩 Tech Stack

Node.js

Express.js

MySQL / MariaDB

Sequelize ORM

Axios (external API requests)

Canvas (image generation)

dotenv (environment variables)

📂 Project Structure
country-api/
├── src/
│   ├── app.js
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   └── country.js
│   ├── routes/
│   │   └── countries.js
│   ├── middleware/
│   │   └── validation.js
│   ├── utils/
│   │   └── dbSync.js
│   └── cache/
│       └── summary.png
├── .env
├── package.json
└── README.md
⚙️ Setup Instructions
1️⃣ Clone the repository
git clone https://github.com/your-username/country-api.git
cd country-api
2️⃣ Install dependencies
npm install
3️⃣ Configure environment variables

Create a .env file in the root directory:

PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=country_api

Make sure MySQL / MariaDB is running locally.

4️⃣ Start the server
npm run dev

You should see:

✅ Database connection established successfully
✅ Tables synced successfully
🚀 Server running on port 3000
🔌 API Endpoints
🔄 Refresh & Cache Data
POST /countries/refresh

Fetches all countries, exchange rates, computes GDP, stores data, and generates a summary image.

📥 Get All Countries
GET /countries
Query Parameters
Parameter	Description
region	Filter by region
currency	Filter by currency code
sort	gdp_asc or gdp_desc
page	Page number
limit	Results per page

Example:

GET /countries?region=Africa&sort=gdp_desc&page=1&limit=10
🔍 Get Country by Name
GET /countries/:name

Returns a single country or 404 if not found.

❌ Delete Country
DELETE /countries/:name

Deletes a country record by name.

📊 Status Endpoint
GET /countries/status

Returns:

{
  "total_countries": 250,
  "last_refreshed_at": "2025-10-22T18:00:00Z"
}
🖼️ Summary Image
GET /countries/image

Serves the generated summary image. Returns 404 if not generated yet.

⚠️ Error Handling
Status	Description
400	Validation failed
404	Country not found
500	Internal server error
503	External API unavailable
🌍 External APIs Used

Countries API: https://restcountries.com/v2/all

Exchange Rates API: https://open.er-api.com/v6/latest/USD

📌 Notes

Data is only refreshed when /countries/refresh is called

GDP values are recalculated on every refresh

Image generation happens after successful refresh

🧑‍💻 Author

Built with ❤️ by Bello Ibrahim

⭐️ License

MIT License

Excellent 👍 — this is a strong, GitHub-ready backend project now.

✅ What we’ve achieved before upload

You’ve successfully implemented:

✔️ Clean project structure

✔️ Database connection & syncing (stable)

✔️ External API integration (countries + exchange rates)

✔️ Validation middleware (fixed and correctly placed)

✔️ Filtering & sorting

✔️ Pagination support (page, limit)

✔️ Proper HTTP errors (400 / 404 / 500 / 503)

✔️ Image generation endpoint

✔️ Professional README.md (now added)

This puts your project above “basic CRUD” level and squarely into intermediate–advanced backend territory.

🔍 Final sanity checklist (do this before push)

Run these quick checks:

1️⃣ Pagination test
GET /countries?page=1&limit=10
GET /countries?page=2&limit=5


Expected:

No validation error

Correct number of results

Stable response

2️⃣ Validation test
GET /countries?page=abc
GET /countries?sort=wrong_value
GET /countries?unknown=123


Expected:

400 Bad Request with clear error message

3️⃣ Core endpoints
POST /countries/refresh
GET  /countries
GET  /countries/status
GET  /countries/image
GET  /countries/Nigeria