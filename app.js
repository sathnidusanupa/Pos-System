/**
 * Super POS - Point of Sale Application
 * Sithmina Communication Book Shop
 * Built with vanilla JavaScript and Dexie.js
 */

const app = {
    currentState: 'pos',

    init: async () => {
        console.log("App Initializing...");
        await pos.init();
        await inventory.init();

        // Setup simple router
        app.navigate('pos');
    },

    navigate: (pageId) => {
        // Update Sidebar
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('bg-slate-800', 'text-white', 'shadow-lg');
            el.classList.add('text-slate-400');
        });

        const activeBtn = document.getElementById(`nav-${pageId}`);
        if (activeBtn) {
            activeBtn.classList.add('bg-slate-800', 'text-white', 'shadow-lg');
            activeBtn.classList.remove('text-slate-400');
        }

        // Switch Views
        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
        const activeView = document.getElementById(`view-${pageId}`);
        if (activeView) {
            activeView.classList.remove('hidden');
            // Animate fade in
            activeView.animate([
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ], { duration: 300, easing: 'ease-out' });
        }

        app.currentState = pageId;

        // Refresh data if needed
        if (pageId === 'products') inventory.load();

        if (pageId === 'orders') orders.load();
        if (pageId === 'stats') stats.load();
        if (pageId === 'customers') customers.load();
    },

    toast: (msg, type = 'success') => {
        const div = document.createElement('div');
        div.className = `fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl z-[200] text-white font-medium transform transition-all duration-300 translate-y-[-20px] opacity-0 flex items-center gap-3 border border-white/10 glass`;

        const icon = type === 'success' ? '<i class="fa-solid fa-check-circle text-green-400"></i>' : '<i class="fa-solid fa-triangle-exclamation text-red-400"></i>';

        div.style.background = 'rgba(15, 23, 42, 0.9)';
        div.innerHTML = `${icon} <span>${msg}</span>`;

        document.body.appendChild(div);

        // Animate in
        requestAnimationFrame(() => {
            div.style.transform = 'translateY(0)';
            div.style.opacity = '1';
        });

        setTimeout(() => {
            div.style.opacity = '0';
            div.style.transform = 'translateY(-20px)';
            setTimeout(() => div.remove(), 300);
        }, 3000);
    }
};

const pos = {
    products: [],

    init: async () => {
        // Load categories listener
        const categoryBtns = document.getElementById('category-list').querySelectorAll('button');
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Reset styles
                categoryBtns.forEach(b => {
                    b.classList.remove('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');
                    b.classList.add('bg-slate-800', 'text-slate-300');
                });
                // Set active
                e.target.classList.remove('bg-slate-800', 'text-slate-300');
                e.target.classList.add('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');

                // Filter
                pos.filter(e.target.innerText);
            });
        });

        // Search listener
        document.getElementById('search-input').addEventListener('keyup', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = pos.products.filter(p => p.name.toLowerCase().includes(term));
            pos.renderGrid(filtered);
        });

        await pos.refresh();
    },

    refresh: async () => {
        pos.products = await db.products.toArray();
        pos.renderGrid(pos.products);
    },

    filter: (category) => {
        if (category === 'All Items') {
            pos.renderGrid(pos.products);
        } else {
            const filtered = pos.products.filter(p => p.category === category);
            pos.renderGrid(filtered);
        }
    },

    renderGrid: (items) => {
        const grid = document.getElementById('product-grid');
        grid.innerHTML = '';

        if (items.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center py-10 text-slate-500">No items found</div>`;
            return;
        }

        items.forEach(p => {
            const card = document.createElement('div');
            card.className = "bg-slate-800 rounded-2xl p-3 shadow-lg border border-slate-700/50 hover:border-primary/50 transition-all cursor-pointer group relative overflow-hidden";
            card.onclick = () => cart.add(p);
            // Add to cart on click

            // Generate initials or icon
            const initial = p.name.charAt(0).toUpperCase();

            card.innerHTML = `
                <div class="h-32 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 mb-3 overflow-hidden relative flex items-center justify-center">
                     <span class="text-6xl font-bold text-slate-600 group-hover:text-primary/50 transition-colors select-none">${initial}</span>
                     <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <i class="fa-solid fa-plus text-white text-3xl drop-shadow-lg transform scale-50 group-hover:scale-100 transition-transform"></i>
                     </div>
                </div>
                <div>
                     <h4 class="font-bold text-slate-100 mb-1 truncate text-sm" title="${p.name}">${p.name}</h4>
                     <div class="flex justify-between items-center">
                        <span class="text-primary font-bold">Rs. ${p.price}</span>
                        <span class="text-xs text-slate-500">${p.stock} left</span>
                     </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }
};

const cart = {
    items: [],

    add: (product) => {
        // Check if exists
        const existing = cart.items.find(i => i.id === product.id);
        if (existing) {
            existing.qty++;
        } else {
            cart.items.push({ ...product, qty: 1 });
        }
        cart.render();

        // Play sound or feedback (Optional)
    },

    remove: (id) => {
        cart.items = cart.items.filter(i => i.id !== id);
        cart.render();
    },

    updateQty: (id, delta) => {
        const item = cart.items.find(i => i.id === id);
        if (item) {
            item.qty += delta;
            if (item.qty <= 0) cart.remove(id);
            else cart.render();
        }
    },

    clear: () => {
        cart.items = [];
        cart.render();
    },

    render: () => {
        const container = document.getElementById('cart-items');
        container.innerHTML = '';

        let total = 0;

        if (cart.items.length === 0) {
            container.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full text-slate-500 opacity-50">
                    <i class="fa-solid fa-basket-shopping text-4xl mb-3"></i>
                    <p>Cart is empty</p>
                </div>`;
        } else {
            cart.items.forEach(item => {
                const rowTotal = item.price * item.qty;
                total += rowTotal;

                const el = document.createElement('div');
                el.className = "flex items-center gap-3 bg-slate-900/50 p-2 rounded-xl mb-2 border border-slate-700/50";
                el.innerHTML = `
                    <div class="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 font-bold border border-slate-700">
                        ${item.name.charAt(0)}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h5 class="text-sm font-bold text-white truncate">${item.name}</h5>
                        <p class="text-xs text-primary font-medium">Rs. ${item.price}</p>
                    </div>
                    <div class="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
                        <button onclick="cart.updateQty(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white transition"><i class="fa-solid fa-minus text-xs"></i></button>
                        <span class="text-sm font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="cart.updateQty(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white transition"><i class="fa-solid fa-plus text-xs"></i></button>
                    </div>
                `;
                container.appendChild(el);
            });
        }

        document.getElementById('cart-subtotal').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('cart-total').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('btn-total').innerText = 'Rs. ' + total.toFixed(2);
    }
};

const checkout = {
    paymentType: 'cash',
    workers: [],

    loadWorkers: () => {
        const saved = localStorage.getItem('pos_workers');
        if (saved) {
            checkout.workers = JSON.parse(saved);
        } else {
            checkout.workers = ['Admin'];
        }
        checkout.renderWorkers();
    },

    renderWorkers: () => {
        const container = document.getElementById('worker-buttons');
        if (!container) return;
        container.innerHTML = '';
        const currentWorker = document.getElementById('pay-worker-name').value;

        checkout.workers.forEach(w => {
            const wrapper = document.createElement('div');
            wrapper.className = "flex bg-slate-800 rounded-lg overflow-hidden border border-slate-700 shadow-sm col-span-1";

            const btn = document.createElement('button');
            const isSelected = currentWorker === w;
            btn.className = `px-3 py-2 font-bold text-sm transition flex-1 text-left truncate ${isSelected ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`;
            btn.innerText = w;
            btn.type = 'button';
            btn.onclick = () => {
                document.getElementById('pay-worker-name').value = w;
                checkout.renderWorkers();
            };

            const delBtn = document.createElement('button');
            delBtn.className = `px-3 flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition border-l border-slate-700 ${isSelected ? 'border-primary/20 bg-primary/10' : ''}`;
            delBtn.innerHTML = '<i class="fa-solid fa-times text-xs"></i>';
            delBtn.title = "Remove Cashier";
            delBtn.type = 'button';
            delBtn.onclick = () => checkout.removeWorker(w);

            wrapper.appendChild(btn);
            wrapper.appendChild(delBtn);
            container.appendChild(wrapper);
        });

        if (!currentWorker && checkout.workers.length > 0) {
            document.getElementById('pay-worker-name').value = checkout.workers[0];
            checkout.renderWorkers();
        }
    },

    addWorker: () => {
        const name = prompt("Enter new cashier name:");
        if (name && name.trim()) {
            const trimmed = name.trim();
            if (!checkout.workers.includes(trimmed)) {
                checkout.workers.push(trimmed);
                localStorage.setItem('pos_workers', JSON.stringify(checkout.workers));
                document.getElementById('pay-worker-name').value = trimmed;
                checkout.renderWorkers();
            } else {
                app.toast("Cashier already exists", "error");
            }
        }
    },

    removeWorker: (w) => {
        if (confirm(`Remove cashier '${w}'?`)) {
            checkout.workers = checkout.workers.filter(worker => worker !== w);
            localStorage.setItem('pos_workers', JSON.stringify(checkout.workers));
            const currentWorker = document.getElementById('pay-worker-name').value;
            if (currentWorker === w) {
                document.getElementById('pay-worker-name').value = '';
            }
            checkout.renderWorkers();
        }
    },


    setPaymentType: (type) => {
        checkout.paymentType = type;
        const btnCash = document.getElementById('pay-type-cash');
        const btnCredit = document.getElementById('pay-type-credit');
        const sectionCash = document.getElementById('pay-cash-section');
        const sectionCredit = document.getElementById('pay-credit-section');
        const sectionCustomer = document.getElementById('pay-customer-section');

        if (type === 'cash') {
            btnCash.classList.remove('bg-slate-800', 'text-slate-400', 'hover:text-white');
            btnCash.classList.add('bg-green-500', 'text-white', 'shadow-lg');

            btnCredit.classList.remove('bg-yellow-500', 'text-black', 'shadow-lg');
            btnCredit.classList.add('text-slate-400', 'hover:text-white');

            sectionCash.classList.remove('hidden');
            sectionCredit.classList.add('hidden');
            sectionCustomer.classList.add('hidden');
        } else {
            btnCash.classList.remove('bg-green-500', 'text-white', 'shadow-lg');
            btnCash.classList.add('bg-slate-800', 'text-slate-400', 'hover:text-white');

            btnCredit.classList.remove('text-slate-400', 'hover:text-white');
            btnCredit.classList.add('bg-yellow-500', 'text-black', 'shadow-lg');

            sectionCash.classList.add('hidden');
            sectionCredit.classList.remove('hidden');
            sectionCustomer.classList.remove('hidden');

            // Populate customers dropdown
            customers.populateSelect();
        }
    },

    showPaymentModal: () => {
        if (cart.items.length === 0) {
            app.toast("Cart is empty!", "error");
            return;
        }

        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        document.getElementById('pay-total').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('pay-credit-total').innerText = 'Rs. ' + total.toFixed(2);

        // Reset to cash
        checkout.setPaymentType('cash');
        document.getElementById('pay-input').value = '';
        document.getElementById('pay-balance').innerText = 'Rs. 0.00';

        const modal = document.getElementById('modal-payment');
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        checkout.loadWorkers();
    },

    closeModal: () => {
        const modal = document.getElementById('modal-payment');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    },

    calculateBalance: () => {
        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const cash = parseFloat(document.getElementById('pay-input').value) || 0;
        const balance = cash - total;

        const balanceEl = document.getElementById('pay-balance');
        balanceEl.innerText = 'Rs. ' + balance.toFixed(2);

        if (balance < 0) balanceEl.className = "text-3xl font-bold text-red-500";
        else balanceEl.className = "text-3xl font-bold text-green-500";
    },

    process: async () => {
        const workerName = document.getElementById('pay-worker-name').value.trim();
        if (!workerName) {
            app.toast("Please enter Cashier / Worker Name!", "error");
            return;
        }

        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        let cash = 0;
        let customerId = null;
        let balance = 0;

        if (checkout.paymentType === 'cash') {
            cash = parseFloat(document.getElementById('pay-input').value) || 0;
            if (cash < total) {
                app.toast("Insufficient Cash!", "error");
                return;
            }
            balance = cash - total;
        } else {
            // Credit
            customerId = document.getElementById('pay-customer-select').value;
            if (!customerId) {
                app.toast("Please select a customer for credit!", "error");
                return;
            }
            cash = 0;
            balance = -total; // Negative balance indicates debt in this context contextually, but for order record keeping:
            // Actually, balance in order usually means change given. For credit, change is 0.
            balance = 0;
        }

        const order = {
            timestamp: Date.now(),
            total: total,
            cash: cash,
            balance: balance,
            items: JSON.parse(JSON.stringify(cart.items)),
            paymentType: checkout.paymentType,
            customerId: customerId ? parseInt(customerId) : null,
            workerName: workerName
        };

        try {
            const orderId = await db.orders.add(order);

            // Update stock
            for (const item of cart.items) {
                const product = await db.products.get(item.id);
                if (product) {
                    await db.products.update(item.id, { stock: product.stock - item.qty });
                }
            }

            if (checkout.paymentType === 'credit' && customerId) {
                const customer = await db.customers.get(parseInt(customerId));
                if (customer) {
                    await db.customers.update(parseInt(customerId), { balance: (customer.balance || 0) + total });
                }
            } else {
                // Cash Sale Transaction
                await db.transactions.add({
                    type: 'sale',
                    amount: total,
                    timestamp: Date.now(),
                    label: `Order #${orderId}`,
                    customerId: null
                });
            }

            checkout.printBill(order, orderId);

            app.toast(checkout.paymentType === 'credit' ? "Added to Credit Ledger!" : "Order processed!");
            checkout.closeModal();
            cart.clear();
            await pos.refresh();
        } catch (e) {
            console.error(e);
            app.toast("Transaction Failed", "error");
        }
    },

    printBill: (order, id) => {
        const now = new Date();
        document.getElementById('bill-date').innerText = now.toLocaleDateString();
        document.getElementById('bill-time').innerText = now.toLocaleTimeString();
        document.getElementById('bill-id').innerText = '#' + id;
        document.getElementById('bill-worker').innerText = order.workerName || 'N/A';

        const tbody = document.getElementById('bill-items');
        tbody.innerHTML = '';

        order.items.forEach(item => {
            tbody.innerHTML += `
                <tr>
                    <td style="text-align: left;">${item.name}</td>
                    <td style="text-align: right;">${item.qty}</td>
                    <td style="text-align: right;">${item.price}</td>
                    <td style="text-align: right;">${item.price * item.qty}</td>
                </tr>
            `;
        });

        document.getElementById('bill-total').innerText = order.total.toFixed(2);

        if (order.paymentType === 'credit') {
            document.getElementById('bill-cash').innerText = "CREDIT";
            document.getElementById('bill-balance').innerText = "0.00";
        } else {
            document.getElementById('bill-cash').innerText = order.cash.toFixed(2);
            document.getElementById('bill-balance').innerText = order.balance.toFixed(2);
        }

        document.body.classList.add('print-bill');
        window.print();
        setTimeout(() => document.body.classList.remove('print-bill'), 1000);
    }
};

const inventory = {
    init: () => {
        // Setup Add form listener
        document.getElementById('form-add-product').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());

            // Validate
            if (!data.name || !data.price) return;

            const product = {
                name: data.name,
                price: parseFloat(data.price),
                stock: parseInt(data.stock) || 0,
                category: data.category || 'Novels'
            };

            await db.products.add(product);
            app.toast("Product Added Successfully");
            inventory.closeModal();
            inventory.load();
            await pos.refresh();
            e.target.reset();
        });

        // Setup Edit form listener
        document.getElementById('form-edit-product').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = parseInt(document.getElementById('edit-product-id').value);
            const name = document.getElementById('edit-product-name').value;
            const price = parseFloat(document.getElementById('edit-product-price').value);
            const stock = parseInt(document.getElementById('edit-product-stock').value) || 0;
            const category = document.getElementById('edit-product-category').value;

            if (!name || !price) return;

            await db.products.update(id, { name, price, stock, category });
            app.toast("Product Updated Successfully");
            inventory.closeEditModal();
            inventory.load();
            await pos.refresh();
        });
    },

    load: async () => {
        const products = await db.products.toArray();
        const tbody = document.getElementById('inventory-table');
        tbody.innerHTML = '';

        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-700/30 transition";
            tr.innerHTML = `
                <td class="p-4 flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-slate-400 font-bold text-xs border border-slate-600">
                        ${p.name.charAt(0)}
                    </div>
                    <span class="font-medium text-white">${p.name}</span>
                </td>
                <td class="p-4 text-slate-400">${p.category}</td>
                <td class="p-4 text-white font-mono">Rs. ${p.price}</td>
                <td class="p-4">
                    <span class="px-2 py-1 rounded text-xs font-bold ${p.stock < 10 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}">
                        ${p.stock} in stock
                    </span>
                </td>
                <td class="p-4 text-center">
                    <button onclick="inventory.showEditModal(${p.id})" class="text-slate-500 hover:text-primary transition mr-3" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="inventory.delete(${p.id})" class="text-slate-500 hover:text-red-400 transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    delete: async (id) => {
        if (confirm("Are you sure?")) {
            await db.products.delete(id);
            app.toast("Product Deleted");
            inventory.load();
        }
    },

    showAddModal: () => {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-add-product');
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        // Timeout to allow display:flex to apply before opacity transition
        setTimeout(() => {
            content.classList.remove('scale-95', 'opacity-0');
            content.classList.add('scale-100', 'opacity-100');
        }, 10);
    },

    closeModal: () => {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-add-product');

        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 300);
    },

    showEditModal: async (id) => {
        const product = await db.products.get(id);
        if (!product) return;

        document.getElementById('edit-product-id').value = product.id;
        document.getElementById('edit-product-name').value = product.name;
        document.getElementById('edit-product-price').value = product.price;
        document.getElementById('edit-product-stock').value = product.stock;
        document.getElementById('edit-product-category').value = product.category;

        const modal = document.getElementById('modal-edit-product');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    },

    closeEditModal: () => {
        const modal = document.getElementById('modal-edit-product');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
};


const orders = {
    load: async () => {
        const list = await db.orders.reverse().toArray();
        const tbody = document.getElementById('orders-table');
        tbody.innerHTML = '';

        if (list.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No orders yet</td></tr>`;
            return;
        }

        list.forEach(o => {
            const date = new Date(o.timestamp).toLocaleString();
            const itemCount = o.items.reduce((acc, i) => acc + i.qty, 0);

            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-700/30 transition";
            tr.innerHTML = `
                <td class="p-4 text-slate-400 font-mono text-xs">#${o.id}</td>
                <td class="p-4 text-white">${date}</td>
                <td class="p-4 text-slate-300 font-medium">${o.workerName || 'N/A'}</td>
                <td class="p-4 text-slate-300">
                    <div class="tooltip relative group">
                        <span>${itemCount} Items</span>
                        <div class="absolute bottom-full left-0 mb-2 w-48 bg-black text-xs p-2 rounded hidden group-hover:block z-50">
                            ${o.items.map(i => `${i.qty}x ${i.name}`).join('<br>')}
                        </div>
                    </div>
                </td>
                <td class="p-4 text-primary font-bold">Rs. ${o.total.toFixed(2)}</td>
                <td class="p-4 text-center">
                    <span class="px-2 py-1 rounded text-xs font-bold ${o.paymentType === 'credit' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}">
                        ${o.paymentType === 'credit' ? 'Credit' : 'Paid'}
                    </span>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
};


const customers = {
    init: () => {
        // Form Listener
        document.getElementById('form-add-customer').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());

            if (!data.name) return;

            await db.customers.add({
                name: data.name,
                phone: data.phone || '',
                balance: 0
            });

            app.toast("Customer Added!");
            customers.closeModal();
            if (app.currentState === 'customers') customers.load();
            if (document.getElementById('modal-payment').classList.contains('flex')) {
                // If payment modal is open, refresh select
                customers.populateSelect();
            }
            e.target.reset();
        });
    },

    load: async () => {
        const list = await db.customers.toArray();
        const grid = document.getElementById('customers-grid');
        grid.innerHTML = '';

        if (list.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center text-slate-500 py-10">No customers found</div>`;
            return;
        }

        list.forEach(c => {
            const card = document.createElement('div');
            card.className = "bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden group hover:border-yellow-500/50 transition-all";

            card.innerHTML = `
                <div class="flex justify-between items-start mb-4">
                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-black font-bold text-xl">
                        ${c.name.charAt(0).toUpperCase()}
                    </div>
                    <div class="bg-slate-900 px-3 py-1 rounded-lg border border-slate-700">
                        <span class="text-xs text-slate-400">Total Debt</span>
                    </div>
                </div>
                
                <h4 class="text-xl font-bold text-white mb-1">${c.name}</h4>
                <p class="text-slate-400 text-sm mb-4"><i class="fa-solid fa-phone text-xs mr-2"></i> ${c.phone || 'N/A'}</p>
                
                <div class="mb-4">
                    <p class="text-3xl font-bold ${c.balance > 0 ? 'text-red-400' : 'text-green-400'}">Rs. ${c.balance.toFixed(2)}</p>
                </div>

                <div class="flex gap-2">
                     <button onclick="customers.settle(${c.id})" class="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded-lg text-sm font-medium transition text-white">Settle</button>
                     <button onclick="customers.delete(${c.id})" class="w-10 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg flex items-center justify-center transition"><i class="fa-solid fa-trash text-sm"></i></button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    settle: async (id) => {
        const amount = prompt("Enter amount to settle (pay):");
        if (amount === null) return;

        const val = parseFloat(amount);
        if (isNaN(val) || val <= 0) {
            app.toast("Invalid amount", "error");
            return;
        }

        const customer = await db.customers.get(id);
        if (customer) {
            const newBalance = customer.balance - val;
            await db.customers.update(id, { balance: newBalance });

            // Log Transaction
            await db.transactions.add({
                type: 'credit_payment',
                amount: val,
                timestamp: Date.now(),
                label: `Payment from ${customer.name}`,
                customerId: id
            });

            app.toast(`Payment of Rs. ${val} recorded!`);
            customers.load();
        }
    },

    delete: async (id) => {
        if (confirm("Delete this customer? This will remove their debt history.")) {
            await db.customers.delete(id);
            customers.load();
            app.toast("Customer removed");
        }
    },

    populateSelect: async () => {
        const list = await db.customers.toArray();
        const select = document.getElementById('pay-customer-select');
        select.innerHTML = '<option value="">Select Customer...</option>';
        list.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.name} (Debt: ${c.balance.toFixed(2)})`;
            select.appendChild(opt);
        });
    },

    showAddModal: () => {
        const modal = document.getElementById('modal-add-customer');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => {
            modal.querySelector('div').classList.remove('scale-95', 'opacity-0');
            modal.querySelector('div').classList.add('scale-100', 'opacity-100');
        }, 10);
    },

    closeModal: () => {
        const modal = document.getElementById('modal-add-customer');
        modal.querySelector('div').classList.remove('scale-100', 'opacity-100');
        modal.querySelector('div').classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 300);
    }
};


const app = {
    currentState: 'pos',

    init: async () => {
        console.log("App Initializing...");
        await pos.init();
        await inventory.init();

        // Setup simple router
        app.navigate('pos');
    },

    navigate: (pageId) => {
        // Update Sidebar
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('bg-slate-800', 'text-white', 'shadow-lg');
            el.classList.add('text-slate-400');
        });

        const activeBtn = document.getElementById(`nav-${pageId}`);
        if (activeBtn) {
            activeBtn.classList.add('bg-slate-800', 'text-white', 'shadow-lg');
            activeBtn.classList.remove('text-slate-400');
        }

        // Switch Views
        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
        const activeView = document.getElementById(`view-${pageId}`);
        if (activeView) {
            activeView.classList.remove('hidden');
            // Animate fade in
            activeView.animate([
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ], { duration: 300, easing: 'ease-out' });
        }

        app.currentState = pageId;

        // Refresh data if needed
        if (pageId === 'products') inventory.load();

        if (pageId === 'orders') orders.load();
        if (pageId === 'stats') stats.load();
        if (pageId === 'customers') customers.load();
    },

    toast: (msg, type = 'success') => {
        const div = document.createElement('div');
        div.className = `fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl z-[200] text-white font-medium transform transition-all duration-300 translate-y-[-20px] opacity-0 flex items-center gap-3 border border-white/10 glass`;

        const icon = type === 'success' ? '<i class="fa-solid fa-check-circle text-green-400"></i>' : '<i class="fa-solid fa-triangle-exclamation text-red-400"></i>';

        div.style.background = 'rgba(15, 23, 42, 0.9)';
        div.innerHTML = `${icon} <span>${msg}</span>`;

        document.body.appendChild(div);

        // Animate in
        requestAnimationFrame(() => {
            div.style.transform = 'translateY(0)';
            div.style.opacity = '1';
        });

        setTimeout(() => {
            div.style.opacity = '0';
            div.style.transform = 'translateY(-20px)';
            setTimeout(() => div.remove(), 300);
        }, 3000);
    }
};

const pos = {
    products: [],

    init: async () => {
        // Load categories listener
        const categoryBtns = document.getElementById('category-list').querySelectorAll('button');
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Reset styles
                categoryBtns.forEach(b => {
                    b.classList.remove('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');
                    b.classList.add('bg-slate-800', 'text-slate-300');
                });
                // Set active
                e.target.classList.remove('bg-slate-800', 'text-slate-300');
                e.target.classList.add('bg-primary', 'text-white', 'shadow-lg', 'shadow-primary/20');

                // Filter
                pos.filter(e.target.innerText);
            });
        });

        // Search listener
        document.getElementById('search-input').addEventListener('keyup', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = pos.products.filter(p => p.name.toLowerCase().includes(term));
            pos.renderGrid(filtered);
        });

        await pos.refresh();
    },

    refresh: async () => {
        pos.products = await db.products.toArray();
        pos.renderGrid(pos.products);
    },

    filter: (category) => {
        if (category === 'All Items') {
            pos.renderGrid(pos.products);
        } else {
            const filtered = pos.products.filter(p => p.category === category);
            pos.renderGrid(filtered);
        }
    },

    renderGrid: (items) => {
        const grid = document.getElementById('product-grid');
        grid.innerHTML = '';

        if (items.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center py-10 text-slate-500">No items found</div>`;
            return;
        }

        items.forEach(p => {
            const card = document.createElement('div');
            card.className = "bg-slate-800 rounded-2xl p-3 shadow-lg border border-slate-700/50 hover:border-primary/50 transition-all cursor-pointer group relative overflow-hidden";
            card.onclick = () => cart.add(p);
            // Add to cart on click

            // Generate initials or icon
            const initial = p.name.charAt(0).toUpperCase();

            card.innerHTML = `
                <div class="h-32 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 mb-3 overflow-hidden relative flex items-center justify-center">
                     <span class="text-6xl font-bold text-slate-600 group-hover:text-primary/50 transition-colors select-none">${initial}</span>
                     <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <i class="fa-solid fa-plus text-white text-3xl drop-shadow-lg transform scale-50 group-hover:scale-100 transition-transform"></i>
                     </div>
                </div>
                <div>
                     <h4 class="font-bold text-slate-100 mb-1 truncate text-sm" title="${p.name}">${p.name}</h4>
                     <div class="flex justify-between items-center">
                        <span class="text-primary font-bold">Rs. ${p.price}</span>
                        <span class="text-xs text-slate-500">${p.stock} left</span>
                     </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }
};

const cart = {
    items: [],

    add: (product) => {
        // Check if exists
        const existing = cart.items.find(i => i.id === product.id);
        if (existing) {
            existing.qty++;
        } else {
            cart.items.push({ ...product, qty: 1 });
        }
        cart.render();

        // Play sound or feedback (Optional)
    },

    remove: (id) => {
        cart.items = cart.items.filter(i => i.id !== id);
        cart.render();
    },

    updateQty: (id, delta) => {
        const item = cart.items.find(i => i.id === id);
        if (item) {
            item.qty += delta;
            if (item.qty <= 0) cart.remove(id);
            else cart.render();
        }
    },

    clear: () => {
        cart.items = [];
        cart.render();
    },

    render: () => {
        const container = document.getElementById('cart-items');
        container.innerHTML = '';

        let total = 0;

        if (cart.items.length === 0) {
            container.innerHTML = `
                <div class="flex flex-col items-center justify-center h-full text-slate-500 opacity-50">
                    <i class="fa-solid fa-basket-shopping text-4xl mb-3"></i>
                    <p>Cart is empty</p>
                </div>`;
        } else {
            cart.items.forEach(item => {
                const rowTotal = item.price * item.qty;
                total += rowTotal;

                const el = document.createElement('div');
                el.className = "flex items-center gap-3 bg-slate-900/50 p-2 rounded-xl mb-2 border border-slate-700/50";
                el.innerHTML = `
                    <div class="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 font-bold border border-slate-700">
                        ${item.name.charAt(0)}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h5 class="text-sm font-bold text-white truncate">${item.name}</h5>
                        <p class="text-xs text-primary font-medium">Rs. ${item.price}</p>
                    </div>
                    <div class="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
                        <button onclick="cart.updateQty(${item.id}, -1)" class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white transition"><i class="fa-solid fa-minus text-xs"></i></button>
                        <span class="text-sm font-bold w-4 text-center">${item.qty}</span>
                        <button onclick="cart.updateQty(${item.id}, 1)" class="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-white transition"><i class="fa-solid fa-plus text-xs"></i></button>
                    </div>
                `;
                container.appendChild(el);
            });
        }

        document.getElementById('cart-subtotal').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('cart-total').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('btn-total').innerText = 'Rs. ' + total.toFixed(2);
    }
};

const checkout = {
    paymentType: 'cash',
    workers: [],

    loadWorkers: () => {
        const saved = localStorage.getItem('pos_workers');
        if (saved) {
            checkout.workers = JSON.parse(saved);
        } else {
            checkout.workers = ['Admin'];
        }
        checkout.renderWorkers();
    },

    renderWorkers: () => {
        const container = document.getElementById('worker-buttons');
        if (!container) return;
        container.innerHTML = '';
        const currentWorker = document.getElementById('pay-worker-name').value;

        checkout.workers.forEach(w => {
            const wrapper = document.createElement('div');
            wrapper.className = "flex bg-slate-800 rounded-lg overflow-hidden border border-slate-700 shadow-sm col-span-1";

            const btn = document.createElement('button');
            const isSelected = currentWorker === w;
            btn.className = `px-3 py-2 font-bold text-sm transition flex-1 text-left truncate ${isSelected ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`;
            btn.innerText = w;
            btn.type = 'button';
            btn.onclick = () => {
                document.getElementById('pay-worker-name').value = w;
                checkout.renderWorkers();
            };

            const delBtn = document.createElement('button');
            delBtn.className = `px-3 flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition border-l border-slate-700 ${isSelected ? 'border-primary/20 bg-primary/10' : ''}`;
            delBtn.innerHTML = '<i class="fa-solid fa-times text-xs"></i>';
            delBtn.title = "Remove Cashier";
            delBtn.type = 'button';
            delBtn.onclick = () => checkout.removeWorker(w);

            wrapper.appendChild(btn);
            wrapper.appendChild(delBtn);
            container.appendChild(wrapper);
        });

        if (!currentWorker && checkout.workers.length > 0) {
            document.getElementById('pay-worker-name').value = checkout.workers[0];
            checkout.renderWorkers();
        }
    },

    addWorker: () => {
        const name = prompt("Enter new cashier name:");
        if (name && name.trim()) {
            const trimmed = name.trim();
            if (!checkout.workers.includes(trimmed)) {
                checkout.workers.push(trimmed);
                localStorage.setItem('pos_workers', JSON.stringify(checkout.workers));
                document.getElementById('pay-worker-name').value = trimmed;
                checkout.renderWorkers();
            } else {
                app.toast("Cashier already exists", "error");
            }
        }
    },

    removeWorker: (w) => {
        if (confirm(`Remove cashier '${w}'?`)) {
            checkout.workers = checkout.workers.filter(worker => worker !== w);
            localStorage.setItem('pos_workers', JSON.stringify(checkout.workers));
            const currentWorker = document.getElementById('pay-worker-name').value;
            if (currentWorker === w) {
                document.getElementById('pay-worker-name').value = '';
            }
            checkout.renderWorkers();
        }
    },


    setPaymentType: (type) => {
        checkout.paymentType = type;
        const btnCash = document.getElementById('pay-type-cash');
        const btnCredit = document.getElementById('pay-type-credit');
        const sectionCash = document.getElementById('pay-cash-section');
        const sectionCredit = document.getElementById('pay-credit-section');
        const sectionCustomer = document.getElementById('pay-customer-section');

        if (type === 'cash') {
            btnCash.classList.remove('bg-slate-800', 'text-slate-400', 'hover:text-white');
            btnCash.classList.add('bg-green-500', 'text-white', 'shadow-lg');

            btnCredit.classList.remove('bg-yellow-500', 'text-black', 'shadow-lg');
            btnCredit.classList.add('text-slate-400', 'hover:text-white');

            sectionCash.classList.remove('hidden');
            sectionCredit.classList.add('hidden');
            sectionCustomer.classList.add('hidden');
        } else {
            btnCash.classList.remove('bg-green-500', 'text-white', 'shadow-lg');
            btnCash.classList.add('bg-slate-800', 'text-slate-400', 'hover:text-white');

            btnCredit.classList.remove('text-slate-400', 'hover:text-white');
            btnCredit.classList.add('bg-yellow-500', 'text-black', 'shadow-lg');

            sectionCash.classList.add('hidden');
            sectionCredit.classList.remove('hidden');
            sectionCustomer.classList.remove('hidden');

            // Populate customers dropdown
            customers.populateSelect();
        }
    },

    showPaymentModal: () => {
        if (cart.items.length === 0) {
            app.toast("Cart is empty!", "error");
            return;
        }

        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        document.getElementById('pay-total').innerText = 'Rs. ' + total.toFixed(2);
        document.getElementById('pay-credit-total').innerText = 'Rs. ' + total.toFixed(2);

        // Reset to cash
        checkout.setPaymentType('cash');
        document.getElementById('pay-input').value = '';
        document.getElementById('pay-balance').innerText = 'Rs. 0.00';

        const modal = document.getElementById('modal-payment');
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        checkout.loadWorkers();
    },

    closeModal: () => {
        const modal = document.getElementById('modal-payment');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    },

    calculateBalance: () => {
        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        const cash = parseFloat(document.getElementById('pay-input').value) || 0;
        const balance = cash - total;

        const balanceEl = document.getElementById('pay-balance');
        balanceEl.innerText = 'Rs. ' + balance.toFixed(2);

        if (balance < 0) balanceEl.className = "text-3xl font-bold text-red-500";
        else balanceEl.className = "text-3xl font-bold text-green-500";
    },

    process: async () => {
        const workerName = document.getElementById('pay-worker-name').value.trim();
        if (!workerName) {
            app.toast("Please enter Cashier / Worker Name!", "error");
            return;
        }

        const total = cart.items.reduce((acc, item) => acc + (item.price * item.qty), 0);
        let cash = 0;
        let customerId = null;
        let balance = 0;

        if (checkout.paymentType === 'cash') {
            cash = parseFloat(document.getElementById('pay-input').value) || 0;
            if (cash < total) {
                app.toast("Insufficient Cash!", "error");
                return;
            }
            balance = cash - total;
        } else {
            // Credit
            customerId = document.getElementById('pay-customer-select').value;
            if (!customerId) {
                app.toast("Please select a customer for credit!", "error");
                return;
            }
            cash = 0;
            balance = -total; // Negative balance indicates debt in this context contextually, but for order record keeping:
            // Actually, balance in order usually means change given. For credit, change is 0.
            balance = 0;
        }

        const order = {
            timestamp: Date.now(),
            total: total,
            cash: cash,
            balance: balance,
            items: JSON.parse(JSON.stringify(cart.items)),
            paymentType: checkout.paymentType,
            customerId: customerId ? parseInt(customerId) : null,
            workerName: workerName
        };

        try {
            const orderId = await db.orders.add(order);

            // Update stock
            for (const item of cart.items) {
                const product = await db.products.get(item.id);
                if (product) {
                    await db.products.update(item.id, { stock: product.stock - item.qty });
                }
            }

            if (checkout.paymentType === 'credit' && customerId) {
                const customer = await db.customers.get(parseInt(customerId));
                if (customer) {
                    await db.customers.update(parseInt(customerId), { balance: (customer.balance || 0) + total });
                }
            } else {
                // Cash Sale Transaction
                await db.transactions.add({
                    type: 'sale',
                    amount: total,
                    timestamp: Date.now(),
                    label: `Order #${orderId}`,
                    customerId: null
                });
            }

            checkout.printBill(order, orderId);

            app.toast(checkout.paymentType === 'credit' ? "Added to Credit Ledger!" : "Order processed!");
            checkout.closeModal();
            cart.clear();
            await pos.refresh();
        } catch (e) {
            console.error(e);
            app.toast("Transaction Failed", "error");
        }
    },

    printBill: (order, id) => {
        const now = new Date();
        document.getElementById('bill-date').innerText = now.toLocaleDateString();
        document.getElementById('bill-time').innerText = now.toLocaleTimeString();
        document.getElementById('bill-id').innerText = '#' + id;
        document.getElementById('bill-worker').innerText = order.workerName || 'N/A';

        const tbody = document.getElementById('bill-items');
        tbody.innerHTML = '';

        order.items.forEach(item => {
            tbody.innerHTML += `
                <tr>
                    <td style="text-align: left;">${item.name}</td>
                    <td style="text-align: right;">${item.qty}</td>
                    <td style="text-align: right;">${item.price}</td>
                    <td style="text-align: right;">${item.price * item.qty}</td>
                </tr>
            `;
        });

        document.getElementById('bill-total').innerText = order.total.toFixed(2);

        if (order.paymentType === 'credit') {
            document.getElementById('bill-cash').innerText = "CREDIT";
            document.getElementById('bill-balance').innerText = "0.00";
        } else {
            document.getElementById('bill-cash').innerText = order.cash.toFixed(2);
            document.getElementById('bill-balance').innerText = order.balance.toFixed(2);
        }

        document.body.classList.add('print-bill');
        window.print();
        setTimeout(() => document.body.classList.remove('print-bill'), 1000);
    }
};

const inventory = {
    init: () => {
        // Setup Add form listener
        document.getElementById('form-add-product').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());

            // Validate
            if (!data.name || !data.price) return;

            const product = {
                name: data.name,
                price: parseFloat(data.price),
                stock: parseInt(data.stock) || 0,
                category: data.category || 'Novels'
            };

            await db.products.add(product);
            app.toast("Product Added Successfully");
            inventory.closeModal();
            inventory.load();
            await pos.refresh();
            e.target.reset();
        });

        // Setup Edit form listener
        document.getElementById('form-edit-product').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = parseInt(document.getElementById('edit-product-id').value);
            const name = document.getElementById('edit-product-name').value;
            const price = parseFloat(document.getElementById('edit-product-price').value);
            const stock = parseInt(document.getElementById('edit-product-stock').value) || 0;
            const category = document.getElementById('edit-product-category').value;

            if (!name || !price) return;

            await db.products.update(id, { name, price, stock, category });
            app.toast("Product Updated Successfully");
            inventory.closeEditModal();
            inventory.load();
            await pos.refresh();
        });
    },

    load: async () => {
        const products = await db.products.toArray();
        const tbody = document.getElementById('inventory-table');
        tbody.innerHTML = '';

        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-700/30 transition";
            tr.innerHTML = `
                <td class="p-4 flex items-center gap-3">
                    <div class="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-slate-400 font-bold text-xs border border-slate-600">
                        ${p.name.charAt(0)}
                    </div>
                    <span class="font-medium text-white">${p.name}</span>
                </td>
                <td class="p-4 text-slate-400">${p.category}</td>
                <td class="p-4 text-white font-mono">Rs. ${p.price}</td>
                <td class="p-4">
                    <span class="px-2 py-1 rounded text-xs font-bold ${p.stock < 10 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}">
                        ${p.stock} in stock
                    </span>
                </td>
                <td class="p-4 text-center">
                    <button onclick="inventory.showEditModal(${p.id})" class="text-slate-500 hover:text-primary transition mr-3" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="inventory.delete(${p.id})" class="text-slate-500 hover:text-red-400 transition" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    delete: async (id) => {
        if (confirm("Are you sure?")) {
            await db.products.delete(id);
            app.toast("Product Deleted");
            inventory.load();
        }
    },

    showAddModal: () => {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-add-product');
        modal.classList.remove('hidden');
        modal.classList.add('flex');

        // Timeout to allow display:flex to apply before opacity transition
        setTimeout(() => {
            content.classList.remove('scale-95', 'opacity-0');
            content.classList.add('scale-100', 'opacity-100');
        }, 10);
    },

    closeModal: () => {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-add-product');

        content.classList.remove('scale-100', 'opacity-100');
        content.classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 300);
    },

    showEditModal: async (id) => {
        const product = await db.products.get(id);
        if (!product) return;

        document.getElementById('edit-product-id').value = product.id;
        document.getElementById('edit-product-name').value = product.name;
        document.getElementById('edit-product-price').value = product.price;
        document.getElementById('edit-product-stock').value = product.stock;
        document.getElementById('edit-product-category').value = product.category;

        const modal = document.getElementById('modal-edit-product');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    },

    closeEditModal: () => {
        const modal = document.getElementById('modal-edit-product');
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
};

const orders = {
    load: async () => {
        const list = await db.orders.reverse().toArray();
        const tbody = document.getElementById('orders-table');
        tbody.innerHTML = '';

        if (list.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No orders yet</td></tr>`;
            return;
        }

        list.forEach(o => {
            const date = new Date(o.timestamp).toLocaleString();
            const itemCount = o.items.reduce((acc, i) => acc + i.qty, 0);

            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-700/30 transition";
            tr.innerHTML = `
                <td class="p-4 text-slate-400 font-mono text-xs">#${o.id}</td>
                <td class="p-4 text-white">${date}</td>
                <td class="p-4 text-slate-300 font-medium">${o.workerName || 'N/A'}</td>
                <td class="p-4 text-slate-300">
                    <div class="tooltip relative group">
                        <span>${itemCount} Items</span>
                        <div class="absolute bottom-full left-0 mb-2 w-48 bg-black text-xs p-2 rounded hidden group-hover:block z-50">
                            ${o.items.map(i => `${i.qty}x ${i.name}`).join('<br>')}
                        </div>
                    </div>
                </td>
                <td class="p-4 text-primary font-bold">Rs. ${o.total.toFixed(2)}</td>
                <td class="p-4 text-center">
                    <span class="px-2 py-1 rounded text-xs font-bold ${o.paymentType === 'credit' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}">
                        ${o.paymentType === 'credit' ? 'Credit' : 'Paid'}
                    </span>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
};

const customers = {
    init: () => {
        // Form Listener
        document.getElementById('form-add-customer').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());

            if (!data.name) return;

            await db.customers.add({
                name: data.name,
                phone: data.phone || '',
                balance: 0
            });

            app.toast("Customer Added!");
            customers.closeModal();
            if (app.currentState === 'customers') customers.load();
            if (document.getElementById('modal-payment').classList.contains('flex')) {
                // If payment modal is open, refresh select
                customers.populateSelect();
            }
            e.target.reset();
        });
    },

    load: async () => {
        const list = await db.customers.toArray();
        const grid = document.getElementById('customers-grid');
        grid.innerHTML = '';

        if (list.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center text-slate-500 py-10">No customers found</div>`;
            return;
        }

        list.forEach(c => {
            const card = document.createElement('div');
            card.className = "bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden group hover:border-yellow-500/50 transition-all";

            card.innerHTML = `
                <div class="flex justify-between items-start mb-4">
                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-black font-bold text-xl">
                        ${c.name.charAt(0).toUpperCase()}
                    </div>
                    <div class="bg-slate-900 px-3 py-1 rounded-lg border border-slate-700">
                        <span class="text-xs text-slate-400">Total Debt</span>
                    </div>
                </div>
                
                <h4 class="text-xl font-bold text-white mb-1">${c.name}</h4>
                <p class="text-slate-400 text-sm mb-4"><i class="fa-solid fa-phone text-xs mr-2"></i> ${c.phone || 'N/A'}</p>
                
                <div class="mb-4">
                    <p class="text-3xl font-bold ${c.balance > 0 ? 'text-red-400' : 'text-green-400'}">Rs. ${c.balance.toFixed(2)}</p>
                </div>

                <div class="flex gap-2">
                     <button onclick="customers.settle(${c.id})" class="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded-lg text-sm font-medium transition text-white">Settle</button>
                     <button onclick="customers.delete(${c.id})" class="w-10 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg flex items-center justify-center transition"><i class="fa-solid fa-trash text-sm"></i></button>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    settle: async (id) => {
        const amount = prompt("Enter amount to settle (pay):");
        if (amount === null) return;

        const val = parseFloat(amount);
        if (isNaN(val) || val <= 0) {
            app.toast("Invalid amount", "error");
            return;
        }

        const customer = await db.customers.get(id);
        if (customer) {
            const newBalance = customer.balance - val;
            await db.customers.update(id, { balance: newBalance });

            // Log Transaction
            await db.transactions.add({
                type: 'credit_payment',
                amount: val,
                timestamp: Date.now(),
                label: `Payment from ${customer.name}`,
                customerId: id
            });

            app.toast(`Payment of Rs. ${val} recorded!`);
            customers.load();
        }
    },

    delete: async (id) => {
        if (confirm("Delete this customer? This will remove their debt history.")) {
            await db.customers.delete(id);
            customers.load();
            app.toast("Customer removed");
        }
    },

    populateSelect: async () => {
        const list = await db.customers.toArray();
        const select = document.getElementById('pay-customer-select');
        select.innerHTML = '<option value="">Select Customer...</option>';
        list.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.name} (Debt: ${c.balance.toFixed(2)})`;
            select.appendChild(opt);
        });
    },

    showAddModal: () => {
        const modal = document.getElementById('modal-add-customer');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => {
            modal.querySelector('div').classList.remove('scale-95', 'opacity-0');
            modal.querySelector('div').classList.add('scale-100', 'opacity-100');
        }, 10);
    },

    closeModal: () => {
        const modal = document.getElementById('modal-add-customer');
        modal.querySelector('div').classList.remove('scale-100', 'opacity-100');
        modal.querySelector('div').classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 300);
    }
};


document.addEventListener('DOMContentLoaded', () => {
    app.init();
    stats.init();
    inventory.init();
    customers.init();
});


