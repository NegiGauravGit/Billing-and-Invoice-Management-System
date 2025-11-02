const express = require('express');
const router = express.Router();
const Customer = require('../models/customer');

// GET /api/customers - Get all customers
router.get('/', async (req, res) => {
  try {
    console.log('Fetching all customers...');
    const customers = await Customer.getAll();
    res.json(customers);
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ 
      error: 'Failed to fetch customers',
      details: error.message 
    });
  }
});

// POST /api/customers - Create new customer
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;
    
    console.log('Creating new customer:', { name, email, phone, address });
    
    if (!name) {
      return res.status(400).json({ 
        error: 'Name is required' 
      });
    }

    const result = await Customer.create({ name, email, phone, address });
    
    console.log('Customer created with ID:', result.insertId);
    
    res.json({ 
      message: 'Customer created successfully', 
      id: result.insertId 
    });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({ 
      error: 'Failed to create customer',
      details: error.message 
    });
  }
});

// PUT /api/customers/:id - Update customer
router.put('/:id', async (req, res) => {
  try {
    const customerId = req.params.id;
    const { name, email, phone, address } = req.body;
    
    console.log('Updating customer:', { customerId, name, email, phone, address });
    
    if (!name) {
      return res.status(400).json({ 
        error: 'Name is required' 
      });
    }

    const result = await Customer.update(customerId, { name, email, phone, address });
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        error: 'Customer not found' 
      });
    }
    
    console.log('Customer updated successfully, ID:', customerId);
    
    res.json({ 
      message: 'Customer updated successfully' 
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({ 
      error: 'Failed to update customer',
      details: error.message 
    });
  }
});

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', async (req, res) => {
  try {
    const customerId = req.params.id;
    
    console.log('Deleting customer ID:', customerId);

    const result = await Customer.delete(customerId);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        error: 'Customer not found' 
      });
    }
    
    console.log('Customer deleted successfully, ID:', customerId);
    
    res.json({ 
      message: 'Customer deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ 
      error: 'Failed to delete customer',
      details: error.message 
    });
  }
});

module.exports = router;