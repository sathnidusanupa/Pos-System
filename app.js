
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
            card.onclick = () => cart.add(p);
            card.className = "bg-slate-800 rounded-2xl p-3 shadow-lg border border-slate-700/50 hover:border-primary/50 transition-all cursor-pointer group relative overflow-hidden";
            card.onclick = () => cart.add(p);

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


document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
