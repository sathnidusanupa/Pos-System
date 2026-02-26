/**
 * Database Configuration - Sithmina Communication POS
 * Uses Dexie.js for IndexedDB management
 */

// Initialize Dexie Database
const db = new Dexie('SithminaBookShop_DB'); // New DB Name to clear images

// Define Schema
db.version(4).stores({
    products: '++id, name, category, price, stock', // Index name, category for searching
    orders: '++id, timestamp, total, paymentType, customerId, workerName',
    customers: '++id, name, phone, balance', // Balance tracks total amount owed
    transactions: '++id, type, amount, timestamp, label, customerId', // type: 'sale', 'credit_payment'
    settings: 'key'
});

// Seed data if empty
db.on('populate', () => {
    db.products.bulkAdd([
        { name: "Madol Doova (Martin Wickramasinghe)", price: 450, category: "Novels", stock: 50 },
        { name: "Gamperaliya", price: 650, category: "Novels", stock: 30 },
        { name: "CR Ex. Book (120 pg)", price: 180, category: "Stationery", stock: 200 },
        { name: "Atlas Ballpoint Pen (Blue)", price: 30, category: "Stationery", stock: 500 },
        { name: "Grade 5 Scholarship Guide", price: 850, category: "Education", stock: 100 },
        { name: "A4 Paper Bundle (500 sheets)", price: 1200, category: "Office", stock: 40 },
        { name: "Harry Potter - Stone", price: 2500, category: "Novels", stock: 15 },
        { name: "Scientific Calculator", price: 4500, category: "Office", stock: 10 },
    ]);
    console.log("Database seeded with Book Shop items (No Images)");
});

db.open().catch(err => {
    console.error("Failed to open db: " + (err.stack || err));
});
