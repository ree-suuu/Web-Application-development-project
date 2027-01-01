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

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const user = getCurrentUser();
    const orderId = 'KLAY-' + Math.floor(100000 + Math.random() * 900000);
    const currentDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const customer = {
      name: (user && user.name) ? user.name : '',
      email: (user && user.email) ? user.email : '',
      phone: (user && user.phone) ? user.phone : '',
      city: 'Kathmandu Valley',
      street: '',
      province: 'Bagmati Province'
    };

    let paymentMethod = 'esewa';

    const origin = window.location.origin || 'http://localhost';
    const esewaPayload = `${origin}/d2-frontend/bill.php?orderId=${encodeURIComponent(orderId)}`;
    let qrSvgHtml = '<div class="qr-fallback-box"><span>QR Code Ready</span></div>';
    if (typeof window.generateQRMatrix === 'function' && typeof window.renderQRAsSVGPath === 'function') {
      try {
        const matrix = window.generateQRMatrix(esewaPayload);
        const qr = window.renderQRAsSVGPath(matrix);
        qrSvgHtml = `
          <div class="qr-svg-wrapper">
            <svg viewBox="0 0 ${qr.size} ${qr.size}" class="esewa-qr-svg" shape-rendering="crispEdges">
              <path d="${qr.path}" fill="#1D231F" />
            </svg>
            <div class="qr-center-emblem"><span>e</span></div>
          </div>
        `;
      } catch (e) {
        // fallback already set
      }
    }

    closeCartDrawer();
    const content = document.getElementById('billReceiptContent');
    const backdrop = document.getElementById('billModalBackdrop');
    if (!content || !backdrop) return;

    function buildPaymentSectionHtml() {
      if (paymentMethod === 'esewa') {
        return `
          <div class="esewa-qr-container">
            <div class="esewa-qr-header">
              <div class="esewa-logo-badge">
                <span class="esewa-icon">e</span>
                <span class="esewa-text">eSewa</span>
              </div>
              <div class="esewa-bill-details">
                <span class="esewa-scan-instruction">Scan with eSewa Mobile App</span>
                <strong class="esewa-payable-val">NPR ${totalAmount.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div class="esewa-qr-box">
              ${qrSvgHtml}
              <p class="qr-caption">
                Bill Order: <strong>#${escapeHtml(orderId)}</strong> &bull; Amount: <strong>${formatNPR(totalAmount)}</strong>
              </p>
            </div>

            <div class="esewa-fallback-row">
              <button type="button" class="esewa-done-proceed-btn" id="confirmCheckoutBtn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Done &amp; Proceed (Confirm Checkout)
              </button>
            </div>
          </div>
        `;
      }

      const btnLabel =
        paymentMethod === 'cod'
          ? `Confirm Order (Cash on Delivery) • ${formatNPR(totalAmount)}`
          : `Pay with Khalti • ${formatNPR(totalAmount)}`;

      return `
        <div class="bill-actions-row">
          <button type="button" class="bill-primary-btn" id="confirmCheckoutBtn">${btnLabel}</button>
          <button type="button" class="bill-secondary-btn" id="billBackToCartBtn">Back to Cart</button>
        </div>
      `;
    }

    function renderConfirmedView(order) {
      const methodLabel =
        order.paymentMethod === 'esewa'
          ? 'eSewa Digital Pay (Verified)'
          : order.paymentMethod === 'cod'
          ? 'Cash on Delivery (COD)'
          : 'Khalti';

      content.innerHTML = `
        <div class="order-confirmed-view">
          <div class="order-success-icon">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <span class="order-kicker">ORDER CONFIRMED</span>
          <h2>Thank You, ${escapeHtml(order.customer)}!</h2>
          <p class="order-subtext">
            Your order <strong>#${escapeHtml(order.orderId)}</strong> is confirmed. We are packaging your genuine cookware for doorstep delivery across Nepal.
          </p>

          <div class="order-meta-box">
            <div class="meta-row">
              <span>Total Bill Paid:</span>
              <strong class="text-terracotta">${formatNPR(order.total)}</strong>
            </div>
            <div class="meta-row">
              <span>Payment Method:</span>
              <strong>${escapeHtml(methodLabel)}</strong>
            </div>
            <div class="meta-row">
              <span>Delivery Address:</span>
              <span>${escapeHtml(order.city)}</span>
            </div>
            <div class="meta-row">
              <span>Contact Phone:</span>
              <span>${escapeHtml(order.phone)}</span>
            </div>
          </div>

          <button type="button" class="bill-primary-btn" id="billFinishOrderBtn">Back to Store</button>
        </div>
      `;

      const finishBtn = document.getElementById('billFinishOrderBtn');
      if (finishBtn) {
        finishBtn.addEventListener('click', () => {
          saveCart([]);
          backdrop.hidden = true;
          showToast(`Order #${order.orderId} confirmed!`, 'success');
        });
      }
    }

    function wirePaymentEvents() {
      const confirmBtn = document.getElementById('confirmCheckoutBtn');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
          const order = {
            orderId: orderId,
            date: currentDate,
            customer: customer.name.trim() || 'Guest Customer',
            email: customer.email.trim() || 'Walk-in / Demo Order',
            phone: customer.phone.trim() || 'N/A',
            city: customer.city.trim() || 'Kathmandu Valley',
            paymentMethod: paymentMethod,
            items: cart,
            subtotal: totalAmount,
            vat: 0,
            total: totalAmount
          };
          saveJson(LAST_ORDER_KEY, order);
          const existingOrders = loadJson(ORDERS_KEY, []);
          existingOrders.unshift({ ...order, status: 'Pending' });
          saveJson(ORDERS_KEY, existingOrders);
          renderConfirmedView(order);
        });
      }

      const backBtn = document.getElementById('billBackToCartBtn');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          backdrop.hidden = true;
          openCartDrawer();
        });
      }
    }

    const itemRows = cart
      .map(
        (item) => `
        <tr>
          <td class="td-item">
            <div class="bill-item-cell">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="bill-item-thumb" />
              <div class="bill-item-meta">
                <span class="bill-item-brand">${escapeHtml(item.brand || '')}</span>
                <span class="bill-item-name">${escapeHtml(item.name)}</span>
              </div>
            </div>
          </td>
          <td class="td-price">${formatNPR(item.price)}</td>
          <td class="td-qty">${item.quantity}</td>
          <td class="td-total">${formatNPR(Number(item.price) * item.quantity)}</td>
        </tr>
      `
      )
      .join('');

    content.innerHTML = `
      <div class="bill-content-scroll">
        <div class="bill-header">
          <div class="bill-brand">
            <img src="assets/images/KLAY_hero.png" alt="KLAY" class="bill-logo-img" />
            <span class="bill-tagline">Authentic Nepali Utensils &amp; Appliances</span>
          </div>
          <div class="bill-meta-header">
            <span class="invoice-badge">OFFICIAL BILL</span>
            <span class="bill-invoice-num">#${escapeHtml(orderId)}</span>
            <span class="bill-date">${escapeHtml(currentDate)}</span>
          </div>
        </div>

        <div class="bill-divider"></div>

        <div class="checkout-customer-section">
          <h4 class="section-title">Delivery &amp; Customer Details</h4>
          <div class="customer-form-grid">
            <div class="form-field">
              <label for="checkout-name">Full Name</label>
              <input type="text" id="checkout-name" name="name" value="${escapeHtml(customer.name)}" placeholder="e.g. Rishu Prajapati" required />
            </div>
            <div class="form-field">
              <label for="checkout-phone">Mobile / Phone</label>
              <input type="tel" id="checkout-phone" name="phone" value="${escapeHtml(customer.phone)}" placeholder="e.g. 9841234567" required />
            </div>
            <div class="form-field">
              <label for="checkout-email">Email Address</label>
              <input type="email" id="checkout-email" name="email" value="${escapeHtml(customer.email)}" placeholder="e.g. rishu@example.com" required />
            </div>
            <div class="form-field">
              <label for="checkout-city">Delivery City / Area</label>
              <input type="text" id="checkout-city" name="city" value="${escapeHtml(customer.city)}" placeholder="e.g. Kathmandu Valley, Lalitpur, Pokhara" required />
            </div>
          </div>
        </div>

        <div class="bill-table-wrapper">
          <table class="bill-table">
            <thead>
              <tr>
                <th class="th-item">Purchased Product</th>
                <th class="th-price">Rate</th>
                <th class="th-qty">Qty</th>
                <th class="th-total">Total</th>
              </tr>
            </thead>
            <tbody>${itemRows}</tbody>
          </table>
        </div>

        <div class="bill-calculation-box">
          <div class="calc-row">
            <span>Items Subtotal (${totalCount} ${totalCount === 1 ? 'item' : 'items'}):</span>
            <span>${formatNPR(totalAmount)}</span>
          </div>
          <div class="calc-row">
            <span>Fragile Packaging &amp; Delivery:</span>
            <span class="free-tag">FREE Across Nepal</span>
          </div>
          <div class="calc-divider"></div>
          <div class="calc-row grand-total-row">
            <span>Total Bill Payable:</span>
            <span class="grand-total-amount">${formatNPR(totalAmount)}</span>
          </div>
        </div>

        <div class="bill-payment-section">
          <span class="payment-label">Choose Payment Option:</span>
          <div class="payment-pill-options">
            <label class="payment-pill active esewa" data-payment-pill="esewa">
              <input type="radio" name="billPayment" value="esewa" checked />
              <span class="pill-dot esewa-dot"></span>
              <span>eSewa (Dynamic QR &amp; Direct Pay)</span>
            </label>
            <label class="payment-pill" data-payment-pill="cod">
              <input type="radio" name="billPayment" value="cod" />
              <span>Cash on Delivery (COD)</span>
            </label>
            <label class="payment-pill" data-payment-pill="khalti">
              <input type="radio" name="billPayment" value="khalti" />
              <span>Khalti</span>
            </label>
          </div>
        </div>

        <div id="billPaymentPanel">${buildPaymentSectionHtml()}</div>
      </div>
    `;

    backdrop.hidden = false;

    content.querySelectorAll('#checkout-name, #checkout-phone, #checkout-email, #checkout-city').forEach((input) => {
      input.addEventListener('input', () => {
        customer[input.name] = input.value;
      });
    });

    content.querySelectorAll('input[name="billPayment"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        paymentMethod = radio.value;
        content.querySelectorAll('[data-payment-pill]').forEach((pill) => {
          const val = pill.dataset.paymentPill;
          pill.className = 'payment-pill';
          if (val === paymentMethod) {
            pill.classList.add('active');
            if (val === 'esewa') pill.classList.add('esewa');
            if (val === 'khalti') pill.classList.add('khalti');
          }
        });
        const panel = document.getElementById('billPaymentPanel');
        if (panel) panel.innerHTML = buildPaymentSectionHtml();
        wirePaymentEvents();
      });
    });

    wirePaymentEvents();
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

    const MIN_PRICE = 300;
    const MAX_PRICE = 6000;

    const MATERIAL_KEYWORDS = {
      'stainless-steel': ['stainless', 'steel'],
      aluminium: ['aluminium', 'aluminum', 'anodised', 'anodized'],
      'terracotta-clay': ['ceramic', 'clay', 'earthen', 'terracotta'],
      'induction-base': ['induction'],
      'insulated-plastic': ['insulated', 'bpa', 'plastic', 'thermal']
    };

    const MATERIAL_LABELS = {
      'stainless-steel': 'Stainless Steel',
      aluminium: 'Aluminium Cookware',
      'terracotta-clay': 'Terracotta & Ceramic',
      'induction-base': 'Induction Compatible',
      'insulated-plastic': 'Insulated / BPA-Free'
    };

    const params = new URLSearchParams(window.location.search);
    const state = {
      categories: params.get('category') ? [params.get('category')] : [],
      brands: params.get('brand') ? [params.get('brand')] : [],
      minPrice: MIN_PRICE,
      maxPrice: MAX_PRICE,
      materials: [],
      stock: 'all',
      sort: 'featured',
      search: ''
    };

    const searchInput = document.getElementById('shopSearchInput');
    const sortSelect = document.getElementById('shopSortSelect');
    const minSlider = document.getElementById('shopPriceMinSlider');
    const maxSlider = document.getElementById('shopPriceMaxSlider');
    const sliderRange = document.getElementById('shopPriceSliderRange');
    const minInput = document.getElementById('shopPriceMinInput');
    const maxInput = document.getElementById('shopPriceMaxInput');
    const priceForm = document.getElementById('shopPriceForm');
    const resetBtn = document.getElementById('shopResetFiltersBtn');
    const activeBadge = document.getElementById('activeFilterBadge');
    const resultsMeta = document.getElementById('shopResultsMeta');
    const chipsBar = document.getElementById('activeFilterChips');
    const mobileFilterBtn = document.getElementById('mobileFilterOpenBtn');
    const sidebarColumn = document.getElementById('shopSidebarColumn');
    const sidebar = document.getElementById('shopSidebarPanel');
    const sidebarClose = document.getElementById('shopSidebarCloseBtn');
    const sidebarBackdrop = document.getElementById('shopFilterBackdrop');

    // Populate live counts in the sidebar (matching React ShopFilterSidebar.jsx)
    document.querySelectorAll('[data-count-category]').forEach((el) => {
      const catId = el.dataset.countCategory;
      const count = PRODUCTS.filter((p) => p.category === catId).length;
      el.textContent = `(${count})`;
    });

    document.querySelectorAll('[data-count-brand]').forEach((el) => {
      const brandName = el.dataset.countBrand.toLowerCase();
      const count = PRODUCTS.filter((p) => (p.brand || '').toLowerCase() === brandName).length;
      el.textContent = `(${count})`;
    });

    document.querySelectorAll('[data-count-material]').forEach((el) => {
      const matId = el.dataset.countMaterial;
      const keywords = MATERIAL_KEYWORDS[matId] || [];
      const count = PRODUCTS.filter((p) => {
        const text = `${p.name} ${p.specs || ''} ${p.description || ''} ${p.material || ''}`.toLowerCase();
        return keywords.some((kw) => text.includes(kw));
      }).length;
      el.textContent = `(${count})`;
    });

    // Collapsible accordion sections
    document.querySelectorAll('[data-toggle-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggleSection;
        const body = document.querySelector(`[data-section-body="${key}"]`);
        const chevron = btn.querySelector('.filter-chevron-icon');
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isExpanded));
        if (body) body.style.display = isExpanded ? 'none' : '';
        if (chevron) chevron.classList.toggle('expanded', !isExpanded);
      });
    });

    function syncPriceUI() {
      const minPct = ((state.minPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
      const maxPct = ((state.maxPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
      if (sliderRange) {
        sliderRange.style.left = `${Math.max(0, Math.min(100, minPct))}%`;
        sliderRange.style.width = `${Math.max(0, Math.min(100, maxPct - minPct))}%`;
      }
      if (minSlider) minSlider.value = String(state.minPrice);
      if (maxSlider) maxSlider.value = String(state.maxPrice);
      if (minInput) minInput.value = String(state.minPrice);
      if (maxInput) maxInput.value = String(state.maxPrice);
    }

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

    document.querySelectorAll('[data-filter-material]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const val = cb.dataset.filterMaterial;
        state.materials = cb.checked
          ? [...new Set([...state.materials, val])]
          : state.materials.filter((m) => m !== val);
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

    if (minSlider) {
      minSlider.addEventListener('input', () => {
        state.minPrice = Math.min(Number(minSlider.value), state.maxPrice - 100);
        syncPriceUI();
        render();
      });
    }

    if (maxSlider) {
      maxSlider.addEventListener('input', () => {
        state.maxPrice = Math.max(Number(maxSlider.value), state.minPrice + 100);
        syncPriceUI();
        render();
      });
    }

    if (priceForm) {
      priceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let min = Number(minInput && minInput.value) || MIN_PRICE;
        let max = Number(maxInput && maxInput.value) || MAX_PRICE;
        if (min > max) {
          const temp = min;
          min = max;
          max = temp;
        }
        state.minPrice = Math.max(MIN_PRICE, min);
        state.maxPrice = Math.min(MAX_PRICE, max);
        syncPriceUI();
        render();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }

    function openMobileFilters() {
      if (sidebarColumn) sidebarColumn.classList.add('mobile-open');
      if (sidebar) sidebar.classList.add('filter-sidebar-mobile-open');
      if (sidebarBackdrop) sidebarBackdrop.style.display = 'block';
    }

    function closeMobileFilters() {
      if (sidebarColumn) sidebarColumn.classList.remove('mobile-open');
      if (sidebar) sidebar.classList.remove('filter-sidebar-mobile-open');
      if (sidebarBackdrop) sidebarBackdrop.style.display = 'none';
    }

    if (mobileFilterBtn) mobileFilterBtn.addEventListener('click', openMobileFilters);
    if (sidebarClose) sidebarClose.addEventListener('click', closeMobileFilters);
    if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeMobileFilters);

    function resetFilters() {
      state.categories = [];
      state.brands = [];
      state.minPrice = MIN_PRICE;
      state.maxPrice = MAX_PRICE;
      state.materials = [];
      state.stock = 'all';
      state.sort = 'featured';
      state.search = '';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'featured';
      syncPriceUI();
      document
        .querySelectorAll('[data-filter-category], [data-filter-brand], [data-filter-material]')
        .forEach((cb) => {
          cb.checked = false;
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

    function getActiveFilterCount() {
      let count = state.categories.length + state.brands.length + state.materials.length;
      if (state.minPrice > MIN_PRICE || state.maxPrice < MAX_PRICE) count++;
      if (state.stock !== 'all') count++;
      if (state.search) count++;
      return count;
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
      list = list.filter((p) => p.price >= state.minPrice && p.price <= state.maxPrice);

      if (state.materials.length > 0) {
        list = list.filter((p) => {
          const text = `${p.name} ${p.specs || ''} ${p.description || ''} ${p.material || ''}`.toLowerCase();
          return state.materials.some((matId) => {
            const keywords = MATERIAL_KEYWORDS[matId] || [];
            return keywords.some((kw) => text.includes(kw));
          });
        });
      }

      if (state.sort === 'price-low') list.sort((a, b) => a.price - b.price);
      if (state.sort === 'price-high') list.sort((a, b) => b.price - a.price);
      if (state.sort === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

      return list;
    }

    function renderChips() {
      const sidebarCount =
        state.categories.length +
        state.brands.length +
        state.materials.length +
        (state.minPrice > MIN_PRICE || state.maxPrice < MAX_PRICE ? 1 : 0);

      if (activeBadge) {
        activeBadge.textContent = String(sidebarCount);
        activeBadge.style.display = sidebarCount > 0 ? 'inline-block' : 'none';
      }
      if (resetBtn) {
        resetBtn.style.display = sidebarCount > 0 ? 'inline-block' : 'none';
      }

      if (!chipsBar) return;
      const totalActive = getActiveFilterCount();
      if (totalActive === 0) {
        chipsBar.style.display = 'none';
        chipsBar.innerHTML = '';
        return;
      }

      const chips = [];
      state.categories.forEach((cat) => {
        chips.push(
          `<button type="button" class="filter-chip" data-remove-cat="${escapeHtml(cat)}">${escapeHtml(getCategoryLabel(cat))} &#x2715;</button>`
        );
      });
      state.brands.forEach((brand) => {
        chips.push(
          `<button type="button" class="filter-chip" data-remove-brand="${escapeHtml(brand)}">${escapeHtml(brand)} &#x2715;</button>`
        );
      });
      if (state.minPrice > MIN_PRICE || state.maxPrice < MAX_PRICE) {
        chips.push(
          `<button type="button" class="filter-chip" data-remove-price>Rs. ${state.minPrice} - Rs. ${state.maxPrice} &#x2715;</button>`
        );
      }
      state.materials.forEach((mat) => {
        chips.push(
          `<button type="button" class="filter-chip" data-remove-mat="${escapeHtml(mat)}">${escapeHtml(MATERIAL_LABELS[mat] || mat)} &#x2715;</button>`
        );
      });
      if (state.search) {
        chips.push(
          `<button type="button" class="filter-chip" data-remove-search>"${escapeHtml(state.search)}" &#x2715;</button>`
        );
      }
      chips.push(`<button type="button" class="clear-all-chip" data-clear-all>Clear All</button>`);

      chipsBar.style.display = 'flex';
      chipsBar.innerHTML = `
        <span class="active-filters-label">Active Filters:</span>
        <div class="active-chips-list">${chips.join('')}</div>
      `;

      chipsBar.querySelectorAll('[data-remove-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.removeCat;
          state.categories = state.categories.filter((c) => c !== val);
          const cb = document.querySelector(`[data-filter-category="${val}"]`);
          if (cb) cb.checked = false;
          render();
        });
      });
      chipsBar.querySelectorAll('[data-remove-brand]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.removeBrand;
          state.brands = state.brands.filter((b) => b !== val);
          const cb = document.querySelector(`[data-filter-brand="${val}"]`);
          if (cb) cb.checked = false;
          render();
        });
      });
      chipsBar.querySelectorAll('[data-remove-price]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.minPrice = MIN_PRICE;
          state.maxPrice = MAX_PRICE;
          syncPriceUI();
          render();
        });
      });
      chipsBar.querySelectorAll('[data-remove-mat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.removeMat;
          state.materials = state.materials.filter((m) => m !== val);
          const cb = document.querySelector(`[data-filter-material="${val}"]`);
          if (cb) cb.checked = false;
          render();
        });
      });
      chipsBar.querySelectorAll('[data-remove-search]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.search = '';
          if (searchInput) searchInput.value = '';
          render();
        });
      });
      const clearAll = chipsBar.querySelector('[data-clear-all]');
      if (clearAll) clearAll.addEventListener('click', resetFilters);
    }

    syncPriceUI();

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
