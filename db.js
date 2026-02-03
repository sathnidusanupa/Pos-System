
// Initialize Dexie Database
const db = new Dexie('SithminaBookShop_DB');

// Define Schema
db.version(1).stores({
    products: '++id, name, category, price, stock',
});

// Seed data if empty
db.on('populate', () => {
    db.products.bulkAdd([
        { name: "Madol Doova (Martin Wickramasinghe)", price: 450, category: "Novels", stock: 50 },
        { name: "Gamperaliya", price: 650, category: "Novels", stock: 30 },
        { name: "CR Ex. Book (120 pg)", price: 180, category: "Stationery", stock: 200 },
        { name: "Atlas Ballpoint Pen (Blue)", price: 30, category: "Stationery", stock: 500 },
    ]);
    console.log("Database seeded with Book Shop items");
});

db.open().catch(err => {
    console.error("Failed to open db: " + (err.stack || err));
});
