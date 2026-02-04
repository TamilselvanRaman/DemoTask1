const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor() {
    this.db = null;
  }

  /**
   * Initialize database connection
   */
  async initialize(dbPath) {
    return new Promise((resolve, reject) => {
      // Ensure database directory exists
      const dbDir = path.dirname(dbPath);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error('Database connection error:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          resolve();
        }
      });
    });
  }

  /**
   * Create database schema
   */
  async createSchema() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Create Products table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS Products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            stock INTEGER NOT NULL DEFAULT 0
          )
        `, (err) => {
          if (err) {
            console.error('Error creating Products table:', err);
            reject(err);
            return;
          }
        });

        // Create Orders table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS Orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            productId INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            timestamp TEXT NOT NULL,
            FOREIGN KEY (productId) REFERENCES Products(id)
          )
        `, (err) => {
          if (err) {
            console.error('Error creating Orders table:', err);
            reject(err);
          } else {
            console.log('Database schema created successfully');
            resolve();
          }
        });
      });
    });
  }

  /**
   * Seed initial data
   */
  async seedData() {
    return new Promise((resolve, reject) => {
      // Check if data already exists
      this.db.get('SELECT COUNT(*) as count FROM Products', [], (err, row) => {
        if (err) {
          reject(err);
          return;
        }

        if (row.count > 0) {
          console.log('Database already seeded');
          resolve();
          return;
        }

        // Insert seed data
        const stmt = this.db.prepare('INSERT INTO Products (name, price, stock) VALUES (?, ?, ?)');
        
        const products = [
          ['Apple', 1.50, 100],
          ['Banana', 0.75, 150],
          ['Orange', 2.00, 80],
          ['Milk (1L)', 3.50, 50],
          ['Bread', 2.50, 60],
          ['Eggs (12)', 4.00, 40],
          ['Cheese', 5.50, 30],
          ['Chicken Breast (1kg)', 8.00, 25]
        ];

        products.forEach(product => {
          stmt.run(product);
        });

        stmt.finalize((err) => {
          if (err) {
            console.error('Error seeding data:', err);
            reject(err);
          } else {
            console.log('Database seeded with sample products');
            resolve();
          }
        });
      });
    });
  }

  /**
   * Execute a query
   */
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }

  /**
   * Get single row
   */
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  /**
   * Get all rows
   */
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Begin transaction
   */
  async beginTransaction() {
    return this.run('BEGIN TRANSACTION');
  }

  /**
   * Commit transaction
   */
  async commit() {
    return this.run('COMMIT');
  }

  /**
   * Rollback transaction
   */
  async rollback() {
    return this.run('ROLLBACK');
  }

  /**
   * Close database connection
   */
  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Database connection closed');
          resolve();
        }
      });
    });
  }
}

module.exports = new Database();
