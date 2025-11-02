const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/product');


router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.getAll();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.get('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.getById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.post('/', async (req, res) => {
  try {
    const { customer_id, date, items } = req.body;
    
    if (!customer_id || !date || !items || items.length === 0) {
      return res.status(400).json({ error: 'Customer, date, and at least one item are required' });
    }

    // Calculate total amount
    let total_amount = 0;
    for (const item of items) {
      total_amount += item.quantity * item.price;
    }

    const invoiceData = {
      customer_id,
      date,
      total_amount,
      items
    };

    const result = await Invoice.create(invoiceData);
    

    for (const item of items) {
      await Product.updateStock(item.product_id, item.quantity);
    }

    res.json({ message: 'Invoice created successfully', id: result.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;