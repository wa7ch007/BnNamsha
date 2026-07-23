const express = require('express');
const cors = require('cors');
const listingRoutes = require('./routes/listingRoutes');
const authRoutes = require('./routes/authRoutes');
const adminListingRoutes = require('./routes/adminListingRoutes');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/listings', listingRoutes);
app.use('/api/admin/auth', authRoutes);
app.use('/api/admin/listings', adminListingRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  if (err.message && err.message.includes('يسمح فقط')) {
    return res.status(400).json({ message: err.message });
  }
  res.status(err.status || 500).json({ message: err.message || 'حدث خطأ في الخادم' });
});

module.exports = app;
