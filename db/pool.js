const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: 'server',
    host: 'localhost',
    database: 'planification_reunio',
    password: process.env.DB_PASSWORD,
    port: 5432
});

module.exports = pool;