const db = require('../config/database');

class Customer {
  static getAll() {
    return new Promise((resolve, reject) => {
      db.query('SELECT * FROM customers ORDER BY created_at DESC', (err, results) => {
        if (err) {
          console.error('Error in Customer.getAll:', err);
          reject(err);
          return;
        }
        resolve(results);
      });
    });
  }

  static create(customer) {
    return new Promise((resolve, reject) => {
      const { name, email, phone, address } = customer;
      
      console.log('🛠️ Executing SQL:', `INSERT INTO customers (name, email, phone, address) VALUES ("${name}", "${email}", "${phone}", "${address}")`);
      
      db.query(
        'INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)',
        [name, email, phone, address],
        (err, results) => {
          if (err) {
            console.error('Error in Customer.create:', err);
            reject(err);
            return;
          }
          console.log('Customer created successfully, ID:', results.insertId);
          resolve(results);
        }
      );
    });
  }

  static update(id, customer) {
    return new Promise((resolve, reject) => {
      const { name, email, phone, address } = customer;
      
      console.log('🛠️ Executing SQL:', `UPDATE customers SET name="${name}", email="${email}", phone="${phone}", address="${address}" WHERE id=${id}`);
      
      db.query(
        'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
        [name, email, phone, address, id],
        (err, results) => {
          if (err) {
            console.error('Error in Customer.update:', err);
            reject(err);
            return;
          }
          console.log('Customer updated successfully, ID:', id);
          resolve(results);
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      console.log('🛠️ Executing SQL:', `DELETE FROM customers WHERE id=${id}`);
      
      db.query(
        'DELETE FROM customers WHERE id = ?',
        [id],
        (err, results) => {
          if (err) {
            console.error('Error in Customer.delete:', err);
            reject(err);
            return;
          }
          console.log('Customer deleted successfully, ID:', id);
          resolve(results);
        }
      );
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      db.query('SELECT * FROM customers WHERE id = ?', [id], (err, results) => {
        if (err) {
          console.error('Error in Customer.getById:', err);
          reject(err);
          return;
        }
        resolve(results[0] || null);
      });
    });
  }
}

module.exports = Customer;