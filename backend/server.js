const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {checkConnection} = require('./config/database')
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/products', require('./routes/Product'));
app.use('/api/customers', require('./routes/Customer'));
app.use('/api/invoices', require('./routes/invoices'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

app.listen(PORT, async() => {
  console.log(`Server is running on port ${PORT}`);
});