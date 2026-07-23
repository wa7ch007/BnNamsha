require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const app = require('../src/app');

// Serverless functions get frozen/thawed between invocations, so a fresh mongoose
// connection per request would exhaust connections quickly. Reuse the connection
// across warm invocations by checking readyState before reconnecting.
let connectionPromise = null;

module.exports = async (req, res) => {
  if (mongoose.connection.readyState === 0) {
    if (!connectionPromise) {
      connectionPromise = connectDB();
    }
    await connectionPromise;
  }
  return app(req, res);
};
