const db = require('../config/database');

class Invoice {
  static getAll() {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT i.*, c.name as customer_name 
        FROM invoices i 
        JOIN customers c ON i.customer_id = c.id 
        ORDER BY i.created_at DESC
      `;
      db.query(query, (err, results) => {
        if (err) reject(err);
        resolve(results);
      });
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      const invoiceQuery = `
        SELECT i.*, c.name as customer_name, c.email, c.phone, c.address 
        FROM invoices i 
        JOIN customers c ON i.customer_id = c.id 
        WHERE i.id = ?
      `;
      
      const itemsQuery = `
        SELECT ii.*, p.name as product_name 
        FROM invoice_items ii 
        JOIN products p ON ii.product_id = p.id 
        WHERE ii.invoice_id = ?
      `;

      db.query(invoiceQuery, [id], (err, invoiceResults) => {
        if (err) reject(err);
        
        if (invoiceResults.length === 0) {
          resolve(null);
          return;
        }

        db.query(itemsQuery, [id], (err, itemsResults) => {
          if (err) reject(err);
          
          const invoice = invoiceResults[0];
          invoice.items = itemsResults;
          resolve(invoice);
        });
      });
    });
  }

  static create(invoiceData) {
    return new Promise((resolve, reject) => {
      const { customer_id, date, total_amount, items } = invoiceData;
      
      db.query(
        'INSERT INTO invoices (customer_id, date, total_amount) VALUES (?, ?, ?)',
        [customer_id, date, total_amount],
        (err, results) => {
          if (err) reject(err);
          
          const invoiceId = results.insertId;
          const itemPromises = items.map(item => {
            return new Promise((resolveItem, rejectItem) => {
              db.query(
                'INSERT INTO invoice_items (invoice_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                [invoiceId, item.product_id, item.quantity, item.price],
                (err) => {
                  if (err) rejectItem(err);
                  resolveItem();
                }
              );
            });
          });

          Promise.all(itemPromises)
            .then(() => resolve({ id: invoiceId }))
            .catch(reject);
        }
      );
    });
  }
}

module.exports = Invoice;