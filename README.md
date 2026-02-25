# Book Shop POS System

A modern Point of Sale system for **Sithmina Communication** book shop.

## Features
- Product catalog with category filtering and search
- Shopping cart with quantity management
- Cash and credit payment processing
- Thermal receipt printing
- Customer credit ledger (Naya Potha)
- Daily sales reports with detailed breakdowns
- Expense tracking and cash drop management
- Admin security with password protection
- Low stock alerts and top products analytics

## Tech Stack
- HTML5 + JavaScript (ES6+)
- Tailwind CSS (CDN)
- Dexie.js (IndexedDB wrapper)
- Anime.js (animations)
- Font Awesome (icons)

## Getting Started
1. Clone the repository
2. Open `index.html` in your browser
3. No build step required - runs entirely client-side

## Database
Uses IndexedDB via Dexie.js with the following tables:
- **products** - Inventory items
- **orders** - Sales records  
- **customers** - Credit customers
- **transactions** - Financial transactions
- **settings** - System settings
