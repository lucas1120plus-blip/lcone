(function () {
  'use strict';

  const CONFIG = window.LC_ONE_CONFIG;
  const CART_STORAGE_KEY = 'lc_one_cart_v1';

  let currentFilter = 'all';
  const productSelections = {};
  let featuredLine = CONFIG.featuredCollection.defaultOption;
  let cart = loadCart();

  /* =========================================================================
   * Helpers
   * =======================================================================*/
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function formatBRL(value) {
    if (typeof value !== 'number') return 'Sob consulta';
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function isPlaceholderPhone() {
    return !CONFIG.whatsappNumber || CONFIG.whatsappNumber === '5500000000000';
  }

  function buildWhatsAppUrl(message) {
    const phone = (CONFIG.whatsappNumber || '').replace(/\D/g, '');
    const base = `https://wa.me/${phone}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const colors =
      type === 'warning'
        ? 'border-amber-400/40 bg-[#1C1F22]/95 text-amber-200'
        : 'border-emerald-500/40 bg-[#1C1F22]/95 text-emerald-100';

    const dot = type === 'warning' ? 'bg-amber-400' : 'bg-emerald-400';

    const toast = document.createElement('div');
    toast.className = `toast-item pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border ${colors} shadow-2xl backdrop-blur-xl text-xs sm:text-sm max-w-sm`;
    toast.innerHTML = `
      <span class="w-2 h-2 rounded-full ${dot} shrink-0"></span>
      <span class="leading-snug">${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function openWhatsAppWithFeedback(message) {
    if (isPlaceholderPhone()) {
      showToast(
        'Dica: atualize seu número real de WhatsApp em assets/js/config.js.',
        'warning'
      );
    }
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  }

  /* =========================================================================
   * Render: Minicurso 8 Passos
   * =======================================================================*/
  function renderMinicurso() {
    const grid = document.getElementById('minicursoGrid');
    if (!grid) return;

    grid.innerHTML = CONFIG.minicursoSteps
      .map(
        (step) => `
        <article class="bento-card p-6 flex flex-col justify-between ${step.featured ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : ''}">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono font-semibold text-emerald-400">${step.num}</span>
              ${
                step.featured
                  ? '<span class="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">Certificado</span>'
                  : ''
              }
            </div>
            <h3 class="font-bold text-white text-base mt-3">${step.title}</h3>
            <p class="text-xs text-gray-400 mt-2 leading-relaxed">${step.desc}</p>
          </div>
        </article>
      `
      )
      .join('');
  }

  /* =========================================================================
   * Render: Featured Signature 3-Lines Options
   * =======================================================================*/
  function renderFeaturedOptions() {
    const container = document.getElementById('featuredLineOptions');
    if (!container) return;

    container.innerHTML = CONFIG.featuredCollection.options
      .map((opt) => {
        const active = opt === featuredLine ? 'active' : '';
        return `
          <button type="button" data-featured-opt="${opt}" class="opt-pill ${active} px-3.5 py-1.5 rounded-lg text-xs font-semibold">
            ${opt}
          </button>
        `;
      })
      .join('');

    container.querySelectorAll('[data-featured-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        featuredLine = btn.dataset.featuredOpt;
        renderFeaturedOptions();
      });
    });
  }

  /* =========================================================================
   * Render: Product Grid
   * =======================================================================*/
  function getProductState(product) {
    if (!productSelections[product.id]) {
      productSelections[product.id] = {
        size: product.defaultSize || product.sizes[0],
        color: product.colors[0]
      };
    }
    return productSelections[product.id];
  }

  function renderProducts(filter = currentFilter) {
    currentFilter = filter;
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    const items =
      filter === 'all'
        ? CONFIG.products
        : CONFIG.products.filter((p) => p.category === filter);

    grid.innerHTML = items
      .map((p) => {
        const st = getProductState(p);
        const badgeStyle = p.badgeClass || 'bg-emerald-500/15 text-emerald-300';
        const cardHighlight = p.highlightClass || '';

        return `
          <article class="bento-card overflow-hidden flex flex-col justify-between ${cardHighlight}" data-product-id="${p.id}">
            <div>
              <!-- Product Photo -->
              <button
                type="button"
                class="group relative block w-full aspect-[4/3] bg-[#14171A] overflow-hidden border-b border-white/10 text-left focus:outline-none"
                data-lightbox-src="${p.image}"
                data-lightbox-caption="${p.name} (${p.id}) — ${p.categoryLabel}"
                aria-label="Ampliar imagem de ${p.name}"
              >
                <img
                  src="${p.image}"
                  alt="${p.name}"
                  loading="lazy"
                  class="w-full h-full ${p.imageFit || 'object-cover'} transition duration-500 group-hover:scale-105"
                />
                <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#14171A]/85 backdrop-blur-md border border-white/15 text-[10px] font-mono font-semibold text-emerald-300">
                  REF. ${p.id}
                </span>
                <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#14171A]/80 backdrop-blur-md border border-white/10 text-[10px] font-medium text-gray-200 opacity-0 group-hover:opacity-100 transition">
                  Ampliar
                </span>
              </button>

              <!-- Info -->
              <div class="p-6 pb-4 space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-block px-2.5 py-0.5 rounded-full ${badgeStyle} text-[11px] font-semibold">
                    ${p.categoryLabel}
                  </span>
                  <span class="text-[11px] text-gray-400 font-medium">${p.badge}</span>
                </div>

                <h3 class="text-lg font-bold text-white leading-snug">${p.name}</h3>
                <p class="text-xs text-gray-400 leading-relaxed">${p.shortDesc}</p>

                <!-- Technical Specs -->
                <dl class="pt-3 border-t border-white/10 space-y-1.5 text-[11px]">
                  ${p.specs
                    .map(
                      ([label, val]) =>
                        `<div><dt class="inline font-semibold text-gray-200">${label}:</dt> <dd class="inline text-gray-400">${val}</dd></div>`
                    )
                    .join('')}
                </dl>
              </div>
            </div>

            <!-- Options & Actions -->
            <div class="px-6 pb-6 pt-2 space-y-4">
              <div class="space-y-3">
                ${
                  p.sizes.length > 1
                    ? `
                    <div>
                      <span class="block text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1.5">Tamanho</span>
                      <div class="flex flex-wrap gap-1.5">
                        ${p.sizes
                          .map(
                            (sz) => `
                            <button
                              type="button"
                              data-opt-product="${p.id}"
                              data-opt-field="size"
                              data-opt-value="${sz}"
                              class="opt-pill ${st.size === sz ? 'active' : ''} px-3 py-1 rounded-lg text-xs font-semibold"
                            >${sz}</button>
                          `
                          )
                          .join('')}
                      </div>
                    </div>`
                    : ''
                }

                ${
                  p.colors.length > 1
                    ? `
                    <div>
                      <span class="block text-[11px] uppercase tracking-wider text-gray-400 font-semibold mb-1.5">Opção / Cor</span>
                      <div class="flex flex-wrap gap-1.5">
                        ${p.colors
                          .map(
                            (cl) => `
                            <button
                              type="button"
                              data-opt-product="${p.id}"
                              data-opt-field="color"
                              data-opt-value="${cl}"
                              class="opt-pill ${st.color === cl ? 'active' : ''} px-2.5 py-1 rounded-lg text-[11px] font-medium"
                            >${cl}</button>
                          `
                          )
                          .join('')}
                      </div>
                    </div>`
                    : `<div class="text-[11px] text-gray-400"><span class="uppercase tracking-wider font-semibold text-gray-300">Acabamento:</span> ${p.colors[0]}</div>`
                }
              </div>

              <div class="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <div>
                  <span class="block text-[10px] uppercase tracking-wider text-gray-400">Investimento</span>
                  <span class="text-sm font-bold text-white">${formatBRL(p.price)}</span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    data-add-cart="${p.id}"
                    class="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white transition"
                    title="Adicionar à sacola"
                  >
                    + Sacola
                  </button>
                  <button
                    type="button"
                    data-direct-wa="${p.id}"
                    class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0B1210] text-xs font-bold transition shadow-md shadow-emerald-500/15"
                  >
                    Pedir
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    bindProductEvents();
  }

  function bindProductEvents() {
    document.querySelectorAll('[data-opt-product]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.optProduct;
        const field = btn.dataset.optField;
        const value = btn.dataset.optValue;
        const product = CONFIG.products.find((p) => p.id === id);
        if (!product) return;
        const st = getProductState(product);
        st[field] = value;

        // Update pill UI in place without full re-render flicker
        const group = btn.parentElement;
        group.querySelectorAll('.opt-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = CONFIG.products.find((p) => p.id === btn.dataset.addCart);
        if (!product) return;
        const st = getProductState(product);
        addToCart({
          id: product.id,
          name: product.name,
          size: st.size,
          color: st.color,
          price: product.price,
          image: product.image
        });
      });
    });

    document.querySelectorAll('[data-direct-wa]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = CONFIG.products.find((p) => p.id === btn.dataset.directWa);
        if (!product) return;
        const st = getProductState(product);
        const optText =
          st.size && st.size !== 'Único'
            ? `Tamanho: ${st.size} · Opção: ${st.color}`
            : `Opção: ${st.color}`;
        const msg = `Olá! Tenho interesse no item da LC One:\n• ${product.name} (REF. ${product.id})\n• ${optText}\n\nPoderia informar valor e disponibilidade?`;
        openWhatsAppWithFeedback(msg);
      });
    });

    bindLightboxTriggers();
  }

  /* =========================================================================
   * Cart (Sacola)
   * =======================================================================*/
  function addToCart(item) {
    const existing = cart.find(
      (c) => c.id === item.id && c.size === item.size && c.color === item.color
    );
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart();
    updateCartUI();
    showToast(`<strong>${item.name}</strong> adicionado à sacola.`);
  }

  function changeCartQty(index, delta) {
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
    updateCartUI();
  }

  function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
    showToast('Sacola esvaziada.');
  }

  function updateCartUI() {
    const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = totalCount;
    });

    const box = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const clearBtn = document.getElementById('clearCartBtn');
    const checkoutBtn = document.getElementById('checkoutCartBtn');

    if (!box) return;

    if (cart.length === 0) {
      box.innerHTML = `
        <div class="text-center py-14 space-y-3">
          <div class="w-12 h-12 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <p class="text-sm text-gray-300 font-medium">Sua sacola está vazia</p>
          <p class="text-xs text-gray-500 max-w-xs mx-auto">Adicione peças do Catálogo Signature para montar seu pedido e enviar tudo de uma vez pelo WhatsApp.</p>
        </div>
      `;
      if (totalEl) totalEl.textContent = 'Sob consulta';
      if (clearBtn) clearBtn.classList.add('hidden');
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    if (clearBtn) clearBtn.classList.remove('hidden');
    if (checkoutBtn) checkoutBtn.disabled = false;

    box.innerHTML = cart
      .map(
        (item, idx) => `
        <div class="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 flex items-center gap-3.5">
          <img src="${item.image}" alt="${item.name}" class="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="text-sm font-bold text-white truncate">${item.name}</div>
            <div class="text-[11px] text-gray-400 mt-0.5">
              ${item.id}${item.size && item.size !== 'Único' ? ` · Tam. ${item.size}` : ''} · ${item.color}
            </div>
            <div class="text-xs text-emerald-400 font-semibold mt-1">${formatBRL(item.price)}</div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-qty-idx="${idx}" data-qty-delta="-1" class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition" aria-label="Diminuir quantidade">−</button>
            <span class="text-xs font-bold w-5 text-center">${item.qty}</span>
            <button type="button" data-qty-idx="${idx}" data-qty-delta="1" class="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition" aria-label="Aumentar quantidade">+</button>
          </div>
        </div>
      `
      )
      .join('');

    box.querySelectorAll('[data-qty-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        changeCartQty(Number(btn.dataset.qtyIdx), Number(btn.dataset.qtyDelta));
      });
    });

    const allHavePrices = cart.every((i) => typeof i.price === 'number');
    if (totalEl) {
      if (allHavePrices) {
        const sum = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
        totalEl.textContent = formatBRL(sum);
      } else {
        totalEl.textContent = 'Sob consulta';
      }
    }
  }

  function checkoutCartWhatsApp() {
    if (cart.length === 0) return;
    const lines = cart.map((i) => {
      const sizeStr = i.size && i.size !== 'Único' ? ` — Tam. ${i.size}` : '';
      return `• ${i.qty}x ${i.name} (REF. ${i.id})${sizeStr} · ${i.color}`;
    });
    const msg = `Olá! Gostaria de consultar/reservar os itens abaixo da Coleção Signature LC One:\n\n${lines.join(
      '\n'
    )}\n\nPoderia confirmar valores e disponibilidade?`;
    openWhatsAppWithFeedback(msg);
  }

  /* =========================================================================
   * Drawers, Modals & Lightbox
   * =======================================================================*/
  function toggleBodyScroll(lock) {
    document.body.style.overflow = lock ? 'hidden' : '';
  }

  function openMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    drawer.classList.remove('hidden');
    toggleBodyScroll(true);
  }

  function closeMobileMenu() {
    const drawer = document.getElementById('mobileDrawer');
    if (!drawer) return;
    drawer.classList.add('hidden');
    toggleBodyScroll(false);
  }

  function openCart() {
    const drawer = document.getElementById('cartDrawer');
    if (!drawer) return;
    drawer.classList.remove('hidden');
    toggleBodyScroll(true);
  }

  function closeCart() {
    const drawer = document.getElementById('cartDrawer');
    if (!drawer) return;
    drawer.classList.add('hidden');
    toggleBodyScroll(false);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('flex');
    toggleBodyScroll(true);
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');
    toggleBodyScroll(false);
  }

  function openLightbox(src, caption) {
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightboxImg');
    const cap = document.getElementById('lightboxCaption');
    if (!lb || !img) return;
    img.src = src;
    img.alt = caption || 'Imagem ampliada LC One';
    if (cap) cap.textContent = caption || '';
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    toggleBodyScroll(true);
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.classList.add('hidden');
    lb.classList.remove('flex');
    toggleBodyScroll(false);
  }

  function bindLightboxTriggers() {
    document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
      if (el.dataset.lbBound === '1') return;
      el.dataset.lbBound = '1';
      el.addEventListener('click', () => {
        openLightbox(el.dataset.lightboxSrc, el.dataset.lightboxCaption);
      });
    });
  }

  /* =========================================================================
   * Scroll Effects (Header, Active Nav, Reveal Animations)
   * =======================================================================*/
  function initScrollEffects() {
    const header = document.getElementById('siteHeader');
    const onScroll = () => {
      if (!header) return;
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Reveal on scroll
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('is-visible'));
    }

    // Active section highlight in nav
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    if ('IntersectionObserver' in window && sections.length && navLinks.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  /* =========================================================================
   * Forms & Global Bindings
   * =======================================================================*/
  function initInteractions() {
    // Sync dynamic contact links from config
    document.querySelectorAll('[data-wa-direct-link]').forEach((a) => {
      a.href = buildWhatsAppUrl('Olá! Vim pelo site da LC One e gostaria de mais informações.');
    });
    document.querySelectorAll('[data-email-link]').forEach((a) => {
      a.href = `mailto:${CONFIG.email}`;
    });

    // Mobile drawer bindings
    document.getElementById('mobileMenuBtn')?.addEventListener('click', openMobileMenu);
    document.getElementById('closeMobileMenuBtn')?.addEventListener('click', closeMobileMenu);
    document.getElementById('mobileMenuBackdrop')?.addEventListener('click', closeMobileMenu);
    document.querySelectorAll('#mobileDrawer a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });
    document.getElementById('mobileLoginBtn')?.addEventListener('click', () => {
      closeMobileMenu();
      openModal('loginModal');
    });

    // Cart drawer bindings
    document.querySelectorAll('[data-open-cart]').forEach((btn) => {
      btn.addEventListener('click', openCart);
    });
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCart);
    document.getElementById('cartBackdrop')?.addEventListener('click', closeCart);
    document.getElementById('clearCartBtn')?.addEventListener('click', clearCart);
    document.getElementById('checkoutCartBtn')?.addEventListener('click', checkoutCartWhatsApp);

    // Login modal bindings
    document.querySelectorAll('[data-open-login]').forEach((btn) => {
      btn.addEventListener('click', () => openModal('loginModal'));
    });
    document.getElementById('closeLoginBtn')?.addEventListener('click', () => closeModal('loginModal'));
    document.getElementById('loginModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'loginModal') closeModal('loginModal');
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('loginEmail');
      const email = emailInput.value.trim();
      const derivedName = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      try {
        localStorage.setItem('lc_one_user_v1', JSON.stringify({ name: derivedName || 'Usuário LC One', email }));
      } catch (_) {}
      const statusBox = document.getElementById('loginFeedback');
      if (statusBox) {
        statusBox.classList.remove('hidden');
        statusBox.textContent = `Entrando como ${email}... abrindo o Painel Unificado LC One.`;
      }
      showToast('Acesso liberado! Abrindo Painel LC One...');
      setTimeout(() => {
        window.location.href = 'app.html';
      }, 450);
    });

    // Lightbox close bindings
    document.getElementById('closeLightboxBtn')?.addEventListener('click', closeLightbox);
    document.getElementById('lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'lightbox') closeLightbox();
    });

    // Filter buttons
    document.querySelectorAll('#filterBar .filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#filterBar .filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderProducts(btn.dataset.filter);
      });
    });

    // Featured Signature actions
    document.getElementById('featuredAddBagBtn')?.addEventListener('click', () => {
      addToCart({
        id: CONFIG.featuredCollection.id,
        name: 'Coleção Signature LC One',
        size: 'Único',
        color: featuredLine,
        price: null,
        image: CONFIG.featuredCollection.image
      });
    });

    document.getElementById('featuredWaBtn')?.addEventListener('click', () => {
      const msg = `Olá! Tenho interesse na Coleção Signature LC One — Linha selecionada: ${featuredLine}. Poderia informar valores e disponibilidade?`;
      openWhatsAppWithFeedback(msg);
    });

    // Quick Contact Form -> WhatsApp
    document.getElementById('contactForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const topic = document.getElementById('contactTopic').value;
      const notes = document.getElementById('contactMessage').value.trim();
      const msg = [
        `Olá! Meu nome é ${name}.`,
        `Assunto: ${topic}.`,
        notes ? `Mensagem: ${notes}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      openWhatsAppWithFeedback(msg);
      showToast('Mensagem montada! Abrindo atendimento no WhatsApp.');
    });

    // Escape key closes any open overlay
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      closeLightbox();
      closeModal('loginModal');
      closeCart();
      closeMobileMenu();
    });
  }

  /* =========================================================================
   * Boot
   * =======================================================================*/
  document.addEventListener('DOMContentLoaded', () => {
    renderMinicurso();
    renderFeaturedOptions();
    renderProducts('all');
    updateCartUI();
    bindLightboxTriggers();
    initScrollEffects();
    initInteractions();
  });
})();
