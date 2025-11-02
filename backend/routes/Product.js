const express = require('express');
const router = express.Router();
const Product = require('../models/product');


router.get('/', async (req, res) => {
  try {
    console.log('📦 Fetching all products...');
    const products = await Product.getAll();
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ 
      error: 'Failed to fetch products',
      details: error.message 
    });
  }
});


router.post('/', async (req, res) => {
  try {
    const { name, price, stock } = req.body;
    
    console.log('Creating new product:', { name, price, stock });
    
    if (!name || !price || !stock) {
      return res.status(400).json({ 
        error: 'All fields are required' 
      });
    }

    const result = await Product.create({ name, price, stock });
    
    console.log('Product created with ID:', result.insertId);
    
    res.json({ 
      message: 'Product created successfully', 
      id: result.insertId 
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ 
      error: 'Failed to create product',
      details: error.message 
    });
  }
});


router.put('/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const { name, price, stock } = req.body;
    
    console.log('Updating product:', { productId, name, price, stock });
    
    if (!name || !price || !stock) {
      return res.status(400).json({ 
        error: 'All fields are required' 
      });
    }

    const result = await Product.update(productId, { name, price, stock });
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        error: 'Product not found' 
      });
    }
    
    console.log('Product updated successfully, ID:', productId);
    
    res.json({ 
      message: 'Product updated successfully' 
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ 
      error: 'Failed to update product',
      details: error.message 
    });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    
    console.log('Deleting product ID:', productId);

    const result = await Product.delete(productId);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        error: 'Product not found' 
      });
    }
    
    console.log('Product deleted successfully, ID:', productId);
    
    res.json({ 
      message: 'Product deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ 
      error: 'Failed to delete product',
      details: error.message 
    });
  }
});

router.patch('/:id/stock', async (req, res) => {
  try {
    const productId = req.params.id;
    const { stock } = req.body;
    
    console.log('Updating product stock:', { productId, stock });
    
    if (stock === undefined) {
      return res.status(400).json({ 
        error: 'Stock quantity is required' 
      });
    }

    const result = await Product.updateStock(productId, stock);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        error: 'Product not found' 
      });
    }
    
    console.log('Product stock updated successfully, ID:', productId);
    
    res.json({ 
      message: 'Product stock updated successfully' 
    });
  } catch (error) {
    console.error('Error updating product stock:', error);
    res.status(500).json({ 
      error: 'Failed to update product stock',
      details: error.message 
    });
  }
});

module.exports = router;