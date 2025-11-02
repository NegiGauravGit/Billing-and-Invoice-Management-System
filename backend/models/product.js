const db = require('../config/database');

class Product {
  static getAll() {
    return new Promise((resolve, reject) => {
      db.query('SELECT * FROM products ORDER BY created_at DESC', (err, results) => {
        if (err) {
          console.error(' Error in Product.getAll:', err);
          reject(err);
          return;
        }
        resolve(results);
      });
    });
  }

  static create(product) {
    return new Promise((resolve, reject) => {
      const { name, price, stock } = product;
      
      console.log('🛠️ Executing SQL:', `INSERT INTO products (name, price, stock) VALUES ("${name}", ${price}, ${stock})`);
      
      db.query(
        'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
        [name, price, stock],
        (err, results) => {
          if (err) {
            console.error(' Error in Product.create:', err);
            reject(err);
            return;
          }
          console.log(' Product created successfully, ID:', results.insertId);
          resolve(results);
        }
      );
    });
  }

  static update(id, product) {
    return new Promise((resolve, reject) => {
      const { name, price, stock } = product;
      
      console.log('🛠️ Executing SQL:', `UPDATE products SET name="${name}", price=${price}, stock=${stock} WHERE id=${id}`);
      
      db.query(
        'UPDATE products SET name = ?, price = ?, stock = ? WHERE id = ?',
        [name, price, stock, id],
        (err, results) => {
          if (err) {
            console.error(' Error in Product.update:', err);
            reject(err);
            return;
          }
          console.log(' Product updated successfully, ID:', id);
          resolve(results);
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      console.log('🛠️ Executing SQL:', `DELETE FROM products WHERE id=${id}`);
      
      db.query(
        'DELETE FROM products WHERE id = ?',
        [id],
        (err, results) => {
          if (err) {
            console.error(' Error in Product.delete:', err);
            reject(err);
            return;
          }
          console.log(' Product deleted successfully, ID:', id);
          resolve(results);
        }
      );
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      db.query('SELECT * FROM products WHERE id = ?', [id], (err, results) => {
        if (err) {
          console.error(' Error in Product.getById:', err);
          reject(err);
          return;
        }
        resolve(results[0] || null);
      });
    });
  }

  static updateStock(id, stock) {
  return new Promise((resolve, reject) => {
    console.log('🛠️ Executing SQL:', `UPDATE products SET stock=${stock} WHERE id=${id}`);
    
    db.query(
      'UPDATE products SET stock = ? WHERE id = ?',
      [stock, id],
      (err, results) => {
        if (err) {
          console.error(' Error in Product.updateStock:', err);
          reject(err);
          return;
        }
        console.log(' Product stock updated successfully, ID:', id);
        resolve(results);
      }
    );
  });
}
}

module.exports = Product;