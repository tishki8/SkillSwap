// Entry point used only on Vercel. Locally, server/server.js starts the API.
// Vercel has no long-running server: it calls this function for each request,
// and an Express app is itself a valid (req, res) handler.
const app = require('../server/app');
const connectDB = require('../server/config/db');
const { mongoUri } = require('../server/config/env');

// WHY cache the promise: a warm function instance is reused between requests,
// so it should connect to MongoDB once, not on every call.
let connection;

module.exports = async (req, res) => {
  try {
    connection = connection || connectDB(mongoUri);
    await connection;
  } catch (error) {
    connection = undefined; // let the next request try again
    console.error('Database connection failed:', error.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'Could not connect to the database' }));
  }
  return app(req, res);
};
