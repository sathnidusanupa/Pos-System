# Book Shop POS System - Technical Documentation

Me POS system eka hadala thiyenne Book Shop ekaka daily wedakatawath pahasu wenna. Frontend ekata modern UI frameworks use karala thiyenawa.

## 🛠 Tech Stack
* **Framework:** React.js (Vite)
* **Styling:** Tailwind CSS
* **UI Components:** DaisyUI (Modern and clean components)
* **State Management:** React Hooks (useState, useEffect)
* **Data Storage:** LocalStorage (Initial stage) or Firebase/MongoDB (Production)

---

## 🚀 Main Features & Technical Functions

### 1. Item Management (Poth Add Kirima)
Poth wala wisathara (Name, Author, Price, Stocks) system ekata ethul kirima meken wenawa.
* **Logic:** Form ekakin data aragena array ekakata save kirima.
* **Function:** `addItem()`, `updateStock()`, `deleteItem()`.

### 2. POS Interface (Sales Terminal)
Customer ganna poth select karana screen eka.
* **Search/Filter:** Poth wala nama ho ID eka anuwa search kirima.
* **Cart System:** Poth select karaddi ewa list ekakata ekathu wenawa.
* **Calculations:** * **Subtotal:** Poth wala mila ekathuwa.
    * **Discount:** Adhu karana gana.
    * **Total:** Anthima mila.

### 3. Billing & Printing (Print Kirima)
Gana hadala iwara unama bill eka print karana eka.
* **Logic:** `window.print()` function eka use karala CSS `print` media query haraha bill format ekata print kirima.
* **Format:** Bill eka shop eke nama, date, poth list eka saha total eka sahitha thermal printer ekakata galapena widihata hada atha.

---

## 📂 System Architecture



1. **Dashboard:** Daily sales and stock summary.
2. **Inventory Screen:** Add/Edit/Remove books.
3. **Sales Screen:** Cart, Total calculation, and Checkout button.
4. **Settings:** Shop details (Name, Address, Phone) for the bill.

---

## 🛠 Next Steps for Development
1. **Setup Vite:** `npm create vite@latest` use karala project eka start karanna.
2. **Install Tailwind & DaisyUI:** Design eka ikman karaganna meka godak udaw wenawa.
3. **Local Storage Logic:** Database ekak hadana kan data nethi nowenna browser eke store karaganna.
