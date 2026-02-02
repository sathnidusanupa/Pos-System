
// Initialize Dexie Database
const db = new Dexie('SithminaBookShop_DB');

// Define Schema
db.version(1).stores({
    products: '++id, name, category, price, stock',
});

db.open().catch(err => {
    console.error("Failed to open db: " + (err.stack || err));
});
