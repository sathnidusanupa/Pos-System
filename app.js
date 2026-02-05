
const app = {
    currentState: 'pos',

    init: async () => {
        console.log("App Initializing...");
        app.navigate('pos');
    },

    navigate: (pageId) => {
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.remove('bg-slate-800', 'text-white', 'shadow-lg');
            el.classList.add('text-slate-400');
        });

        const activeBtn = document.getElementById(`nav-${pageId}`);
        if (activeBtn) {
            activeBtn.classList.add('bg-slate-800', 'text-white', 'shadow-lg');
            activeBtn.classList.remove('text-slate-400');
        }

        document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
        const activeView = document.getElementById(`view-${pageId}`);
        if (activeView) {
            activeView.classList.remove('hidden');
            activeView.animate([
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ], { duration: 300, easing: 'ease-out' });
        }

        app.currentState = pageId;
    },

    toast: (msg, type = 'success') => {
        const div = document.createElement('div');
        div.className = `fixed top-6 right-6 px-6 py-4 rounded-xl shadow-2xl z-[200] text-white font-medium transform transition-all duration-300 translate-y-[-20px] opacity-0 flex items-center gap-3 border border-white/10 glass`;

        const icon = type === 'success' ? '<i class="fa-solid fa-check-circle text-green-400"></i>' : '<i class="fa-solid fa-triangle-exclamation text-red-400"></i>';

        div.style.background = 'rgba(15, 23, 42, 0.9)';
        div.innerHTML = `${icon} <span>${msg}</span>`;

        document.body.appendChild(div);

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

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
