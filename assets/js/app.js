/**
 * KLAY Store — D2 Frontend JavaScript (No Database Required)
 * Handles navigation, localStorage cart, quantity modal, checkout bill,
 * demo auth, shop filtering/search/sorting, product modal, and contact form.
 */
(function () {
  'use strict';

  const CART_KEY = 'klay_d2_cart';
  const USER_KEY = 'klay_d2_user';
  const LAST_ORDER_KEY = 'klay_d2_last_order';
  const PRODUCTS_OVERRIDE_KEY = 'klay_d2_products_override';
  const ORDERS_KEY = 'klay_d2_orders';
  const INQUIRIES_KEY = 'klay_d2_inquiries';
  const CUSTOMERS_KEY = 'klay_d2_customers';

  const CATEGORIES = [
    { id: 'pressure-cooker', shortName: 'Pressure Cooker' },
    { id: 'rice-cooker', shortName: 'Rice Cooker' },
    { id: 'electric-kettle', shortName: 'Electric Kettle' },
    { id: 'fan', shortName: 'Fan' },
    { id: 'bucket', shortName: 'Bucket' },
    { id: 'ceramics', shortName: 'Ceramics' },
    { id: 'mixer', shortName: 'Mixer Grinder' },
    { id: 'bottles', shortName: 'Bottles' },
    { id: 'lunch-box', shortName: 'Lunch Box' },
    { id: 'kitchen-rack', shortName: 'Kitchen Rack' }
  ];

  const PRODUCTS = (() => {
    try {
      const override = JSON.parse(localStorage.getItem(PRODUCTS_OVERRIDE_KEY) || 'null');
      if (Array.isArray(override)) return override;
    } catch {
      // fallback to static data
    }
    return Array.isArray(window.KLAY_PRODUCTS) ? window.KLAY_PRODUCTS : [];
  })();

  function formatNPR(amount) {
    return 'Rs. ' + Number(amount || 0).toLocaleString('en-IN');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryLabel(catId) {
    const found = CATEGORIES.find((c) => c.id === catId);
    return found ? found.shortName : catId;
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  /* ==================== TOAST NOTIFICATIONS ==================== */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'd2-toast ' + type;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  /* ==================== AUTH (DEMO LOCALSTORAGE) ==================== */
  function getCurrentUser() {
    return loadJson(USER_KEY, null);
  }

  function getInitial(user) {
    if (!user) return 'U';
    if (user.name && user.name.trim()) return user.name.trim().charAt(0).toUpperCase();
    if (user.email && user.email.trim()) return user.email.trim().charAt(0).toUpperCase();
    return 'U';
  }

  function renderAuthUI() {
    const user = getCurrentUser();
    const desktop = document.getElementById('desktopAuthContainer');
    const mobile = document.getElementById('mobileAuthContainer');
    const cartCount = getCart().reduce((sum, item) => sum + item.quantity, 0);

    if (desktop) {
      if (!user) {
        desktop.innerHTML = '<a href="login.php" class="login-btn desktop-only">Login</a>';
      } else {
        const firstName = (user.name || 'Account').trim().split(' ')[0];
        desktop.innerHTML = `
          <div class="user-menu-container desktop-only" id="userMenuContainer">
            <button type="button" class="user-profile-toggle" id="userProfileToggle" aria-expanded="false" aria-haspopup="true">
              <div class="user-avatar-badge">${escapeHtml(getInitial(user))}</div>
              <span class="user-profile-name">${escapeHtml(firstName)}</span>
              <svg class="user-profile-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <div class="profile-dropdown" id="profileDropdown" hidden role="menu">
              <div class="dropdown-user-header">
                <div class="user-avatar-badge large">${escapeHtml(getInitial(user))}</div>
                <div class="dropdown-user-details">
                  <p class="dropdown-name">${escapeHtml(user.name || 'KLAY Member')}</p>
                  <p class="dropdown-email">${escapeHtml(user.email || '')}</p>
                  <span class="dropdown-badge">KLAY Member</span>
                </div>
              </div>
              <div class="dropdown-divider"></div>
              <div class="dropdown-menu-links">
                <button type="button" class="dropdown-link btn-like" data-open-cart>View Cart Basket (${cartCount})</button>
                <a href="shop.php" class="dropdown-link">Explore Utensils &amp; Shop</a>
                <a href="contact.php" class="dropdown-link">Customer Support</a>
              </div>
              <div class="dropdown-divider"></div>
              <button type="button" class="dropdown-logout-btn" id="desktopLogoutBtn">Sign Out</button>
            </div>
          </div>
        `;

        const toggle = document.getElementById('userProfileToggle');
        const dropdown = document.getElementById('profileDropdown');
        if (toggle && dropdown) {
          toggle.addEventListener('click', () => {
            const isHidden = dropdown.hidden;
            dropdown.hidden = !isHidden;
            toggle.classList.toggle('open', isHidden);
            toggle.setAttribute('aria-expanded', String(isHidden));
          });
        }
        const logoutBtn = document.getElementById('desktopLogoutBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', handleLogout);
        }
      }
    }

    if (mobile) {
      if (!user) {
        mobile.innerHTML = '<a href="login.php" class="login-btn mobile-login-btn">Login / Register</a>';
      } else {
        mobile.innerHTML = `
          <div class="mobile-user-card">
            <div class="mobile-user-profile">
              <div class="user-avatar-badge">${escapeHtml(getInitial(user))}</div>
              <div class="mobile-user-info">
                <span class="mobile-user-name">${escapeHtml(user.name || 'Member')}</span>
                <span class="mobile-user-email">${escapeHtml(user.email || '')}</span>
              </div>
            </div>
            <button type="button" class="mobile-logout-btn" id="mobileLogoutBtn">Sign Out</button>
          </div>
        `;
        const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
        if (mobileLogoutBtn) {
          mobileLogoutBtn.addEventListener('click', handleLogout);
        }
      }
    }
  }

  function handleLogout() {
    localStorage.removeItem(USER_KEY);
    renderAuthUI();
    showToast('Signed out successfully.', 'success');
    if (window.location.pathname.endsWith('login.php')) {
      window.location.reload();
    }
  }

  /* ==================== CART STATE ==================== */
  function getCart() {
    return loadJson(CART_KEY, []);
  }

  function saveCart(cart) {
    saveJson(CART_KEY, cart);
    updateCartBadges();
    renderCartDrawer();
  }

  function updateCartBadges() {
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.js-cart-count').forEach((el) => {
      el.textContent = String(count);
    });
    document.querySelectorAll('.js-cart-badge').forEach((el) => {
      el.textContent = String(count);
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  function addToCart(product, quantity) {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: product.image,
        quantity: qty
      });
    }
    saveCart(cart);
    showToast(`Added ${qty} × ${product.name} to cart`, 'cart');
  }

  function updateCartItemQty(productId, delta) {
    let cart = getCart();
    cart = cart
      .map((item) => (item.id === productId ? { ...item, quantity: item.quantity + delta } : item))
      .filter((item) => item.quantity > 0);
    saveCart(cart);
  }

  function removeCartItem(productId) {
    const cart = getCart().filter((item) => item.id !== productId);
    saveCart(cart);
  }

  /* ==================== CART DRAWER ==================== */
  function openCartDrawer() {
    const backdrop = document.getElementById('cartDrawerBackdrop');
    if (!backdrop) return;
    renderCartDrawer();
    backdrop.hidden = false;
  }

  function closeCartDrawer() {
    const backdrop = document.getElementById('cartDrawerBackdrop');
    if (backdrop) backdrop.hidden = true;
  }

  function renderCartDrawer() {
    const body = document.getElementById('cartDrawerBody');
    const footer = document.getElementById('cartDrawerFooter');
    const countPill = document.getElementById('cartDrawerCount');
    const subtotalEl = document.getElementById('cartSubtotalAmount');
    if (!body || !footer || !countPill || !subtotalEl) return;

    const cart = getCart();
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    countPill.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;
    subtotalEl.textContent = formatNPR(subtotal);

    if (cart.length === 0) {
      body.innerHTML = `
        <div class="cart-empty-box">
          <h4>Your cart is empty</h4>
          <p>Browse cookware and appliances to add items to your basket.</p>
          <a href="shop.php" class="btn btn-primary" style="margin-top: 1rem;">Browse Shop</a>
        </div>
      `;
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'block';
    body.innerHTML = cart
      .map(
        (item) => `
      <div class="d2-cart-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="d2-cart-item-info">
          <h4>${escapeHtml(item.name)}</h4>
          <div class="d2-cart-item-meta">${escapeHtml(item.brand)} &bull; ${formatNPR(item.price)} each</div>
          <div class="d2-cart-item-controls">
            <div class="d2-mini-qty">
              <button type="button" data-qty-minus="${escapeHtml(item.id)}" aria-label="Decrease quantity">&minus;</button>
              <span>${item.quantity}</span>
              <button type="button" data-qty-plus="${escapeHtml(item.id)}" aria-label="Increase quantity">+</button>
            </div>
            <strong>${formatNPR(item.price * item.quantity)}</strong>
            <button type="button" class="d2-remove-btn" data-remove-item="${escapeHtml(item.id)}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    body.querySelectorAll('[data-qty-minus]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartItemQty(btn.dataset.qtyMinus, -1));
    });
    body.querySelectorAll('[data-qty-plus]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartItemQty(btn.dataset.qtyPlus, 1));
    });
    body.querySelectorAll('[data-remove-item]').forEach((btn) => {
      btn.addEventListener('click', () => removeCartItem(btn.dataset.removeItem));
    });
  }

  /* ==================== QUANTITY MODAL ==================== */
  let pendingProduct = null;

  function openQuantityModal(product) {
    if (!product) return;
    pendingProduct = product;
    const backdrop = document.getElementById('qtyModalBackdrop');
    if (!backdrop) return;

    document.getElementById('qtyModalImage').src = product.image;
    document.getElementById('qtyModalImage').alt = product.name;
    document.getElementById('qtyModalBrand').textContent = product.brand;
    document.getElementById('qtyModalTitle').textContent = product.name;
    document.getElementById('qtyModalPrice').textContent = formatNPR(product.price) + ' per unit';

    const input = document.getElementById('qtyInput');
    input.value = '1';
    updateQtySubtotal();
    backdrop.hidden = false;
  }

  function closeQuantityModal() {
    const backdrop = document.getElementById('qtyModalBackdrop');
    if (backdrop) backdrop.hidden = true;
    pendingProduct = null;
  }

  function updateQtySubtotal() {
    const input = document.getElementById('qtyInput');
    const out = document.getElementById('qtySubtotalText');
    if (!input || !out || !pendingProduct) return;
    const qty = Math.max(1, parseInt(input.value, 10) || 1);
    out.textContent = formatNPR(pendingProduct.price * qty);
  }

  /* ==================== CHECKOUT BILL MODAL ==================== */
  function openCheckoutBill() {
    const cart = getCart();
    if (cart.length === 0) {
      showToast('Your cart is empty.', 'error');
      return;
    }
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const vat = Math.round(subtotal * 0.13);
    const total = subtotal + vat;
    const user = getCurrentUser();
    const order = {
      orderId: 'KLAY-' + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toLocaleString('en-NP'),
      customer: user ? user.name : 'Guest Customer',
      email: user ? user.email : 'Walk-in / Demo Order',
      items: cart,
      subtotal,
      vat,
      total
    };
    saveJson(LAST_ORDER_KEY, order);
    const existingOrders = loadJson(ORDERS_KEY, []);
    existingOrders.unshift({ ...order, status: 'Pending' });
    saveJson(ORDERS_KEY, existingOrders);

    closeCartDrawer();
    const content = document.getElementById('billReceiptContent');
    const backdrop = document.getElementById('billModalBackdrop');
    if (!content || !backdrop) return;

    content.innerHTML = buildBillHtml(order, true);
    backdrop.hidden = false;

    const printBtn = content.querySelector('[data-print-bill]');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
    const clearBtn = content.querySelector('[data-finish-order]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        saveCart([]);
        backdrop.hidden = true;
        showToast(`Order ${order.orderId} confirmed (demo receipt saved).`, 'success');
      });
    }
  }

  function buildBillHtml(order, showModalActions) {
    const rows = order.items
      .map(
        (item) => `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${item.quantity}</td>
        <td>${formatNPR(item.price * item.quantity)}</td>
      </tr>
    `
      )
      .join('');

    return `
      <div class="d2-bill-header">
        <h2>KLAY Utensils &amp; Appliances</h2>
        <p class="d2-bill-meta">Order ID: <strong>${escapeHtml(order.orderId)}</strong> &bull; ${escapeHtml(order.date)}</p>
        <p class="d2-bill-meta">Customer: ${escapeHtml(order.customer)} (${escapeHtml(order.email)})</p>
      </div>
      <table class="d2-bill-table">
        <thead>
          <tr><th>Item</th><th>Qty</th><th>Amount</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="d2-bill-totals">
        <div class="d2-bill-total-line"><span>Subtotal</span><span>${formatNPR(order.subtotal)}</span></div>
        <div class="d2-bill-total-line"><span>VAT (13%)</span><span>${formatNPR(order.vat)}</span></div>
        <div class="d2-bill-total-line grand"><span>Grand Total</span><span>${formatNPR(order.total)}</span></div>
      </div>
      ${
        showModalActions
          ? `<div class="d2-bill-actions">
              <button type="button" class="btn btn-secondary" data-print-bill>Print Bill</button>
              <a href="bill.php?orderId=${encodeURIComponent(order.orderId)}" class="btn btn-secondary">Open Receipt Page</a>
              <button type="button" class="btn btn-primary" data-finish-order>Confirm Order</button>
            </div>`
          : `<div class="d2-bill-actions">
              <button type="button" class="btn btn-secondary" onclick="window.print()">Print Receipt</button>
              <a href="shop.php" class="btn btn-primary">Continue Shopping</a>
            </div>`
      }
    `;
  }

  /* ==================== SHOP PAGE LOGIC ==================== */
  function initShopPage() {
    const grid = document.getElementById('shopProductsGrid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      categories: params.get('category') ? [params.get('category')] : [],
      brands: params.get('brand') ? [params.get('brand')] : [],
      maxPrice: 6000,
      material: '',
      stock: 'all',
      sort: 'featured',
      search: ''
    };

    const searchInput = document.getElementById('shopSearchInput');
    const sortSelect = document.getElementById('shopSortSelect');
    const priceRange = document.getElementById('shopPriceRange');
    const priceLabel = document.getElementById('shopPriceMaxLabel');
    const stockSelect = document.getElementById('shopStockSelect');
    const resetBtn = document.getElementById('shopResetFiltersBtn');
    const resultsMeta = document.getElementById('shopResultsMeta');
    const chipsBar = document.getElementById('activeFilterChips');
    const mobileFilterBtn = document.getElementById('mobileFilterOpenBtn');
    const sidebar = document.getElementById('shopSidebarPanel');
    const sidebarClose = document.getElementById('shopSidebarCloseBtn');

    // Sync initial checkboxes from URL params
    document.querySelectorAll('[data-filter-category]').forEach((cb) => {
      cb.checked = state.categories.includes(cb.dataset.filterCategory);
      cb.addEventListener('change', () => {
        const val = cb.dataset.filterCategory;
        state.categories = cb.checked
          ? [...new Set([...state.categories, val])]
          : state.categories.filter((c) => c !== val);
        render();
      });
    });

    document.querySelectorAll('[data-filter-brand]').forEach((cb) => {
      cb.checked = state.brands.includes(cb.dataset.filterBrand);
      cb.addEventListener('change', () => {
        const val = cb.dataset.filterBrand;
        state.brands = cb.checked
          ? [...new Set([...state.brands, val])]
          : state.brands.filter((b) => b !== val);
        render();
      });
    });

    document.querySelectorAll('[data-filter-material]').forEach((radio) => {
      radio.addEventListener('change', () => {
        state.material = radio.value;
        render();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.search = searchInput.value.trim();
        render();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sort = sortSelect.value;
        render();
      });
    }

    if (priceRange && priceLabel) {
      priceRange.addEventListener('input', () => {
        state.maxPrice = Number(priceRange.value);
        priceLabel.textContent = formatNPR(state.maxPrice);
        render();
      });
    }

    if (stockSelect) {
      stockSelect.addEventListener('change', () => {
        state.stock = stockSelect.value;
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }

    if (mobileFilterBtn && sidebar) {
      mobileFilterBtn.addEventListener('click', () => sidebar.classList.add('open-mobile'));
    }
    if (sidebarClose && sidebar) {
      sidebarClose.addEventListener('click', () => sidebar.classList.remove('open-mobile'));
    }

    function resetFilters() {
      state.categories = [];
      state.brands = [];
      state.maxPrice = 6000;
      state.material = '';
      state.stock = 'all';
      state.sort = 'featured';
      state.search = '';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      if (priceRange) priceRange.value = '6000';
      if (priceLabel) priceLabel.textContent = formatNPR(6000);
      if (stockSelect) stockSelect.value = 'all';
      document.querySelectorAll('[data-filter-category], [data-filter-brand]').forEach((cb) => {
        cb.checked = false;
      });
      document.querySelectorAll('[data-filter-material]').forEach((r) => {
        r.checked = r.value === '';
      });
      window.history.replaceState({}, '', 'shop.php');
      render();
    }

    function openProductModal(product) {
      const backdrop = document.getElementById('productModalBackdrop');
      if (!backdrop) return;
      document.getElementById('modalProductImg').src = product.image;
      document.getElementById('modalProductImg').alt = product.name;
      document.getElementById('modalProductBadge').textContent = product.badge || '';
      document.getElementById('modalProductBrand').textContent = product.brand;
      document.getElementById('modalProductCategory').textContent = getCategoryLabel(product.category);
      document.getElementById('modalProductTitle').textContent = product.name;
      document.getElementById('modalProductPrice').textContent = formatNPR(product.price);
      document.getElementById('modalProductDesc').textContent = product.description;

      const specsBox = document.getElementById('modalProductSpecs');
      specsBox.innerHTML = (product.specs || '')
        .split(' | ')
        .filter(Boolean)
        .map((s) => `<span class="spec-chip">✓ ${escapeHtml(s)}</span>`)
        .join('');

      const addBtn = document.getElementById('modalAddToCartBtn');
      addBtn.textContent = 'Add to Cart • ' + formatNPR(product.price);
      addBtn.onclick = () => {
        backdrop.hidden = true;
        openQuantityModal(product);
      };

      backdrop.hidden = false;
    }

    const productModalBackdrop = document.getElementById('productModalBackdrop');
    if (productModalBackdrop) {
      productModalBackdrop.addEventListener('click', (e) => {
        if (e.target === productModalBackdrop) productModalBackdrop.hidden = true;
      });
      document.querySelectorAll('[data-close-product-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          productModalBackdrop.hidden = true;
        });
      });
    }

    function getFilteredProducts() {
      let list = [...PRODUCTS];

      if (state.search) {
        const q = state.search.toLowerCase();
        list = list.filter((p) =>
          `${p.name} ${p.brand} ${p.specs || ''} ${p.description || ''} ${p.category || ''}`
            .toLowerCase()
            .includes(q)
        );
      }
      if (state.categories.length > 0) {
        list = list.filter((p) => state.categories.includes(p.category));
      }
      if (state.brands.length > 0) {
        list = list.filter((p) =>
          state.brands.some((b) => b.toLowerCase() === (p.brand || '').toLowerCase())
        );
      }
      list = list.filter((p) => p.price <= state.maxPrice);

      if (state.stock === 'in-stock') {
        list = list.filter((p) => (typeof p.stock === 'number' ? p.stock : 10) > 0);
      } else if (state.stock === 'out-of-stock') {
        list = list.filter((p) => (typeof p.stock === 'number' ? p.stock : 10) <= 0);
      }

      if (state.material) {
        const map = {
          'stainless-steel': ['stainless', 'steel'],
          aluminium: ['aluminium', 'aluminum', 'anodised', 'anodized'],
          'terracotta-clay': ['ceramic', 'clay', 'earthen', 'terracotta'],
          'induction-base': ['induction'],
          'insulated-plastic': ['insulated', 'bpa', 'plastic', 'thermal']
        };
        const keywords = map[state.material] || [];
        list = list.filter((p) => {
          const text = `${p.name} ${p.specs || ''} ${p.description || ''}`.toLowerCase();
          return keywords.some((kw) => text.includes(kw));
        });
      }

      if (state.sort === 'price-low') list.sort((a, b) => a.price - b.price);
      if (state.sort === 'price-high') list.sort((a, b) => b.price - a.price);
      if (state.sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

      return list;
    }

    function renderChips() {
      if (!chipsBar) return;
      const chips = [];
      state.categories.forEach((cat) => {
        chips.push(`<span class="filter-chip">${escapeHtml(getCategoryLabel(cat))}</span>`);
      });
      state.brands.forEach((brand) => {
        chips.push(`<span class="filter-chip">${escapeHtml(brand)}</span>`);
      });
      if (state.maxPrice < 6000) {
        chips.push(`<span class="filter-chip">Up to ${formatNPR(state.maxPrice)}</span>`);
      }
      if (state.material) {
        chips.push(`<span class="filter-chip">${escapeHtml(state.material)}</span>`);
      }
      if (state.search) {
        chips.push(`<span class="filter-chip">"${escapeHtml(state.search)}"</span>`);
      }

      if (chips.length === 0) {
        chipsBar.style.display = 'none';
        chipsBar.innerHTML = '';
        return;
      }
      chipsBar.style.display = 'flex';
      chipsBar.innerHTML = `
        <span class="active-filters-label">Active Filters:</span>
        <div class="active-chips-list">${chips.join('')}</div>
      `;
    }

    function render() {
      const items = getFilteredProducts();
      renderChips();

      if (resultsMeta) {
        resultsMeta.innerHTML = state.search
          ? `<strong>${items.length}</strong> result${items.length !== 1 ? 's' : ''} for <em>"${escapeHtml(state.search)}"</em>`
          : `Showing <strong>${items.length}</strong> ${items.length === 1 ? 'product' : 'products'}`;
      }

      if (items.length === 0) {
        grid.innerHTML = `
          <div class="empty-products-state" style="grid-column: 1 / -1;">
            <div class="empty-icon-box">🔍</div>
            <h3>No matching products found</h3>
            <p>Try clearing some filters or adjusting your price slider to discover items.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = items
        .map(
          (item) => `
        <article class="shop-card clickable-card" data-product-id="${escapeHtml(item.id)}" tabindex="0" role="button">
          <div class="shop-icon-wrapper">
            ${item.badge ? `<span class="product-tag">${escapeHtml(item.badge)}</span>` : ''}
            <img class="shop-image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          </div>
          <div class="shop-content">
            <div class="product-meta">
              <span class="brand-badge-pill">${escapeHtml(item.brand)}</span>
              <span class="product-cat-tag">${escapeHtml(getCategoryLabel(item.category))}</span>
            </div>
            <h3>${escapeHtml(item.name)}</h3>
            ${item.specs ? `<p class="product-specs-line">${escapeHtml(item.specs)}</p>` : ''}
            <div class="shop-price-row">
              <span class="price">${formatNPR(item.price)}</span>
              <button type="button" class="add-cart-btn" data-add-cart="${escapeHtml(item.id)}">Add to Cart</button>
            </div>
            <div class="card-details-footer">
              <button type="button" class="card-details-btn" data-view-details="${escapeHtml(item.id)}">Click for Details</button>
            </div>
          </div>
        </article>
      `
        )
        .join('');

      grid.querySelectorAll('[data-add-cart]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const prod = PRODUCTS.find((p) => p.id === btn.dataset.addCart);
          openQuantityModal(prod);
        });
      });

      grid.querySelectorAll('[data-view-details]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const prod = PRODUCTS.find((p) => p.id === btn.dataset.viewDetails);
          openProductModal(prod);
        });
      });

      grid.querySelectorAll('.shop-card').forEach((card) => {
        card.addEventListener('click', () => {
          const prod = PRODUCTS.find((p) => p.id === card.dataset.productId);
          openProductModal(prod);
        });
      });
    }

    render();
  }

  /* ==================== CONTACT FORM LOGIC ==================== */
  function initContactPage() {
    const form = document.getElementById('contactForm');
    const success = document.getElementById('contactSuccess');
    const resetBtn = document.getElementById('contactResetBtn');
    const nameOut = document.getElementById('contactSuccessName');
    if (!form || !success) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name')?.value.trim() || 'Friend';
      const email = document.getElementById('email')?.value.trim() || '';
      const subject = document.getElementById('subject')?.value.trim() || 'General Inquiry';
      const message = document.getElementById('message')?.value.trim() || '';
      const inquiries = loadJson(INQUIRIES_KEY, []);
      inquiries.unshift({
        id: 'inq-' + Date.now(),
        name,
        email,
        subject,
        message,
        date: new Date().toISOString().slice(0, 10),
        status: 'Unread'
      });
      saveJson(INQUIRIES_KEY, inquiries);
      if (nameOut) nameOut.textContent = name;
      form.hidden = true;
      success.hidden = false;
      showToast('Message received! We will reply shortly.', 'success');
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        success.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ==================== LOGIN / REGISTER PAGE LOGIC ==================== */
  function initLoginPage() {
    const form = document.getElementById('klayAuthForm');
    if (!form) return;

    const card = document.getElementById('authCardContainer');
    const alreadyCard = document.getElementById('alreadyLoggedCard');
    const modeChips = document.querySelectorAll('[data-auth-mode]');
    const title = document.getElementById('authTitle');
    const subtitle = document.getElementById('authSubtitle');
    const nameField = document.getElementById('authNameField');
    const confirmField = document.getElementById('authConfirmField');
    const submitBtn = document.getElementById('authSubmitBtn');
    const alertBox = document.getElementById('authAlertBox');
    let mode = 'register';

    const existing = getCurrentUser();
    if (existing && alreadyCard && card) {
      card.hidden = true;
      alreadyCard.hidden = false;
      document.getElementById('alreadyAvatarBadge').textContent = getInitial(existing);
      document.getElementById('alreadyNameHeading').textContent = 'Welcome Back, ' + (existing.name || 'Member') + '!';
      document.getElementById('alreadyEmailText').textContent = existing.email || '';
      document.getElementById('alreadyLogoutBtn').addEventListener('click', handleLogout);
      return;
    }

    function setMode(nextMode) {
      mode = nextMode;
      const isReg = mode === 'register';
      card.classList.toggle('register-mode', isReg);
      card.classList.toggle('signin-mode', !isReg);
      modeChips.forEach((c) => c.classList.toggle('active', c.dataset.authMode === mode));
      if (nameField) nameField.hidden = !isReg;
      if (confirmField) confirmField.hidden = !isReg;
      if (title) title.textContent = isReg ? 'Create an account' : 'Welcome back';
      if (subtitle) {
        subtitle.textContent = isReg
          ? 'Sign up and get access to genuine Nepali cookware & fast delivery'
          : 'Sign in to access your kitchen utensils & orders';
      }
      if (submitBtn) submitBtn.textContent = isReg ? 'Submit' : 'Sign In';
      if (alertBox) alertBox.hidden = true;
    }

    modeChips.forEach((chip) => {
      chip.addEventListener('click', () => setMode(chip.dataset.authMode));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('auth-name')?.value.trim() || '';
      const email = document.getElementById('auth-email')?.value.trim().toLowerCase() || '';
      const password = document.getElementById('auth-password')?.value || '';
      const confirm = document.getElementById('auth-confirmPassword')?.value || '';

      if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email)) {
        alertBox.className = 'crextio-alert error';
        alertBox.textContent = 'Please provide a valid Gmail address (@gmail.com).';
        alertBox.hidden = false;
        return;
      }

      if (mode === 'register' && password !== confirm) {
        alertBox.className = 'crextio-alert error';
        alertBox.textContent = 'Passwords do not match. Please retype carefully.';
        alertBox.hidden = false;
        return;
      }

      const displayName = mode === 'register' ? name || email.split('@')[0] : email.split('@')[0];
      saveJson(USER_KEY, { name: displayName, email });
      if (mode === 'register') {
        const customers = loadJson(CUSTOMERS_KEY, []);
        if (!customers.some((c) => c.email === email)) {
          customers.unshift({
            name: displayName,
            email,
            role: 'Customer',
            joined: new Date().toISOString().slice(0, 10)
          });
          saveJson(CUSTOMERS_KEY, customers);
        }
      }
      renderAuthUI();
      showToast(
        mode === 'register'
          ? `Welcome to KLAY, ${displayName}! Account created (demo mode).`
          : `Welcome back, ${displayName}!`,
        'success'
      );
      setTimeout(() => {
        window.location.href = 'shop.php';
      }, 650);
    });
  }

  /* ==================== STANDALONE BILL PAGE ==================== */
  function initBillPage() {
    const container = document.getElementById('standaloneBillContainer');
    if (!container) return;
    const order = loadJson(LAST_ORDER_KEY, null);
    if (!order) {
      container.innerHTML = `
        <div class="d2-bill-header">
          <h2>No Recent Order Found</h2>
          <p class="d2-bill-meta">Add items to your cart and complete checkout to preview a receipt.</p>
        </div>
        <div style="text-align: center;">
          <a href="shop.php" class="btn btn-primary">Go to Shop</a>
        </div>
      `;
      return;
    }
    container.innerHTML = buildBillHtml(order, false);
  }

  /* ==================== GLOBAL BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    renderAuthUI();
    updateCartBadges();
    renderCartDrawer();

    // Mobile hamburger toggle
    const hamburger = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navbarLinks');
    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        const open = navLinks.classList.toggle('active');
        hamburger.setAttribute('aria-expanded', String(open));
      });
    }

    // Delegated open-cart trigger
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-cart]')) {
        openCartDrawer();
      }
      // Close profile dropdown on outside click
      const menu = document.getElementById('userMenuContainer');
      const dropdown = document.getElementById('profileDropdown');
      const toggle = document.getElementById('userProfileToggle');
      if (menu && dropdown && toggle && !menu.contains(e.target)) {
        dropdown.hidden = true;
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Cart drawer close & actions
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('cartDrawerBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'cartDrawerBackdrop') closeCartDrawer();
    });
    document.getElementById('clearCartBtn')?.addEventListener('click', () => {
      saveCart([]);
      showToast('Cart cleared.', 'success');
    });
    document.getElementById('checkoutBtn')?.addEventListener('click', openCheckoutBill);

    // Quantity modal events
    document.getElementById('closeQtyModalBtn')?.addEventListener('click', closeQuantityModal);
    document.getElementById('qtyModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'qtyModalBackdrop') closeQuantityModal();
    });
    document.getElementById('qtyDecreaseBtn')?.addEventListener('click', () => {
      const input = document.getElementById('qtyInput');
      input.value = String(Math.max(1, (parseInt(input.value, 10) || 1) - 1));
      updateQtySubtotal();
    });
    document.getElementById('qtyIncreaseBtn')?.addEventListener('click', () => {
      const input = document.getElementById('qtyInput');
      input.value = String(Math.min(99, (parseInt(input.value, 10) || 1) + 1));
      updateQtySubtotal();
    });
    document.getElementById('qtyInput')?.addEventListener('input', updateQtySubtotal);
    document.getElementById('confirmAddToCartBtn')?.addEventListener('click', () => {
      const qty = parseInt(document.getElementById('qtyInput').value, 10) || 1;
      if (pendingProduct) {
        addToCart(pendingProduct, qty);
      }
      closeQuantityModal();
    });

    // Bill modal close
    document.getElementById('closeBillModalBtn')?.addEventListener('click', () => {
      document.getElementById('billModalBackdrop').hidden = true;
    });
    document.getElementById('billModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'billModalBackdrop') e.target.hidden = true;
    });

    // Escape key closes open modals/drawers
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      closeCartDrawer();
      closeQuantityModal();
      const bill = document.getElementById('billModalBackdrop');
      if (bill) bill.hidden = true;
      const prod = document.getElementById('productModalBackdrop');
      if (prod) prod.hidden = true;
    });

    // Initialize page-specific modules
    initShopPage();
    initContactPage();
    initLoginPage();
    initBillPage();
  });
})();
