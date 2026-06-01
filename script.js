/* ============================================
   GARGALHADA — Scripts interativos
   Menu, busca, filtros, carrinho, toast
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------- HEADER SCROLL ---------- */
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });

    /* ---------- MENU MOBILE ---------- */
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        nav.classList.toggle('active');
    });

    // Fechar menu ao clicar em link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            nav.classList.remove('active');
        });
    });

    /* ---------- BARRA DE BUSCA ---------- */
    const searchToggle = document.getElementById('searchToggle');
    const searchBar = document.getElementById('searchBar');
    const searchClose = document.getElementById('searchClose');
    const searchInput = document.getElementById('searchInput');

    searchToggle.addEventListener('click', () => {
        searchBar.classList.add('active');
        setTimeout(() => searchInput.focus(), 300);
    });
    searchClose.addEventListener('click', () => {
        searchBar.classList.remove('active');
    });

    /* ---------- LINK ATIVO NO MENU ---------- */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        sections.forEach(section => {
            const top = section.offsetTop - 120;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollY >= top && scrollY < top + height) {
                navLinks.forEach(l => l.classList.remove('active'));
                const active = document.querySelector(`.nav-link[href="#${id}"]`);
                if (active) active.classList.add('active');
            }
        });
    }, { passive: true });

    /* ---------- FILTROS DE LIVROS ---------- */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const bookCards = document.querySelectorAll('.book-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            bookCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeInUp 0.4s backwards';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    /* ---------- FAVORITAR ---------- */
    document.querySelectorAll('.book-fav').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            btn.classList.toggle('active');
            showToast(btn.classList.contains('active') ? '❤️ Adicionado aos favoritos' : '💔 Removido dos favoritos');
        });
    });

    /* ---------- CARRINHO ---------- */
    const cartBtn = document.getElementById('cartBtn');
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartBody = document.getElementById('cartBody');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    let cart = [];

    const openCart = () => {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
    };
    const closeCart = () => {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
    };

    cartBtn.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Cor de fundo da capa (simulação)
    const covers = {
        'Rindo à Toa': 'linear-gradient(135deg, #FFD23F 0%, #FFA500 100%)',
        'Diário de um Caótico': 'linear-gradient(135deg, #FF6B6B 0%, #EE5A6F 100%)',
        'Minha Vida em Erros': 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)',
        'O Guia do Cínico': 'linear-gradient(135deg, #1F2937 0%, #111827 100%)',
        'Nada a Declarar': 'linear-gradient(135deg, #6EE7B7 0%, #10B981 100%)',
        'Crônicas do Caos': 'linear-gradient(135deg, #F472B6 0%, #EC4899 100%)',
        'Confissões de um Tio': 'linear-gradient(135deg, #60A5FA 0%, #2563EB 100%)',
        'Manual do Adulto': 'linear-gradient(135deg, #FB923C 0%, #EA580C 100%)'
    };

    const emojis = {
        'Rindo à Toa': '🎤',
        'Diário de um Caótico': '😂',
        'Minha Vida em Erros': '📝',
        'O Guia do Cínico': '🎭',
        'Nada a Declarar': '🤣',
        'Crônicas do Caos': '😆',
        'Confissões de um Tio': '🤪',
        'Manual do Adulto': '🤓'
    };

    // Adicionar ao carrinho
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', () => {
            const title = btn.dataset.title;
            const price = parseFloat(btn.dataset.price);

            const existing = cart.find(item => item.title === title);
            if (existing) {
                existing.qty += 1;
            } else {
                cart.push({ title, price, qty: 1 });
            }

            renderCart();
            showToast(`😂 "${title}" adicionado!`);

            // Animação do contador
            cartCount.classList.remove('bump');
            void cartCount.offsetWidth;
            cartCount.classList.add('bump');
        });
    });

    function renderCart() {
        // Atualiza contador
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCount.textContent = totalItems;

        if (cart.length === 0) {
            cartBody.innerHTML = '<p class="cart-empty">Seu carrinho está vazio 😢<br>Que tal dar uma olhada nos livros?</p>';
            cartTotal.textContent = 'R$ 0,00';
            return;
        }

        // Renderiza itens
        cartBody.innerHTML = cart.map((item, index) => `
            <div class="cart-item">
                <div class="cart-item-cover" style="background: ${covers[item.title] || '#FFD23F'}; color: ${item.title === 'O Guia do Cínico' || item.title === 'Confissões de um Tio' ? '#fff' : '#1F2937'}">
                    ${emojis[item.title] || '📚'}
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" data-action="decrease" data-index="${index}">−</button>
                        <span class="cart-item-qty">${item.qty}</span>
                        <button class="qty-btn" data-action="increase" data-index="${index}">+</button>
                        <button class="cart-item-remove" data-action="remove" data-index="${index}" aria-label="Remover">🗑️</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Total
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

        // Bind ações
        cartBody.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const action = btn.dataset.action;
                if (action === 'increase') cart[index].qty += 1;
                if (action === 'decrease') cart[index].qty = Math.max(1, cart[index].qty - 1);
                if (action === 'remove') cart.splice(index, 1);
                renderCart();
            });
        });
    }

    // Finalizar compra
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('🛒 Carrinho vazio!');
            return;
        }
        showToast('🎉 Compra finalizada com sucesso!');
        cart = [];
        renderCart();
        setTimeout(closeCart, 800);
    });

    /* ---------- TOAST ---------- */
    const toast = document.getElementById('toast');
    let toastTimeout;

    function showToast(message, type = 'success') {
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }

    /* ---------- NEWSLETTER ---------- */
    const newsletterForm = document.getElementById('newsletterForm');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('📬 Inscrição confirmada! Bem-vindo ao clube!');
        newsletterForm.reset();
    });

    /* ---------- REVEAL ANIMATIONS ---------- */
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    reveals.forEach(el => observer.observe(el));

    // Adiciona classe reveal em alguns elementos estratégicos
    document.querySelectorAll('.category-card, .book-card, .author-card, .why-card').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });

});