/**
 * KLAY Store — Admin Panel Logic (D2 Frontend Prototype)
 * Shares localStorage keys with storefront app.js so changes reflect live.
 */
(function () {
  'use strict';

  const PRODUCTS_OVERRIDE_KEY = 'klay_d2_products_override';
  const ORDERS_KEY = 'klay_d2_orders';
  const INQUIRIES_KEY = 'klay_d2_inquiries';
  const CUSTOMERS_KEY = 'klay_d2_customers';
  const USER_KEY = 'klay_d2_user';
  const SYNC_FLAG_KEY = 'klay_d2_synced_v2';

  const CATEGORY_LABELS = {
    'pressure-cooker': 'Pressure Cooker',
    'rice-cooker': 'Rice Cooker',
    'electric-kettle': 'Electric Kettle',
    fan: 'Fan',
    bucket: 'Bucket',
    ceramics: 'Ceramics',
    mixer: 'Mixer Grinder',
    bottles: 'Bottles',
    'lunch-box': 'Lunch Box',
    'kitchen-rack': 'Kitchen Rack'
  };

  const TAB_META = {
    overview: ['Dashboard Overview', 'Monitor store inventory, orders, and customer messages.'],
    products: ['Products Management', 'Add, edit, restock, or remove items from the live catalog.'],
    orders: ['Orders Management', 'Review customer orders and update fulfillment statuses.'],
    inquiries: ['Customer Messages', 'Read and resolve inquiries submitted via the Contact page.'],
    customers: ['Registered Customers', 'View demo customer accounts created on the storefront.']
  };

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

  function toAdminImageSrc(src) {
    const clean = src || 'assets/images/KLAY_hero.png';
    if (/^(https?:|data:|\/|\.\.\/)/.test(clean)) return clean;
    return '../' + clean;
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
      // Ignore storage errors
    }
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'd2-toast ' + type;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  /* ==================== DATA LOADERS & SEEDING ==================== */
  function getProducts() {
    const override = loadJson(PRODUCTS_OVERRIDE_KEY, null);
    if (Array.isArray(override)) return override;
    return Array.isArray(window.KLAY_PRODUCTS) ? window.KLAY_PRODUCTS.map((p) => ({ ...p })) : [];
  }

  function saveProducts(list) {
    saveJson(PRODUCTS_OVERRIDE_KEY, list);
  }

  function getOrders() {
    const existing = loadJson(ORDERS_KEY, null);
    if (Array.isArray(existing)) return existing;
    const seeded = [
      {
        orderId: 'KLAY-482104',
        date: '2026-12-28 11:20 AM',
        customer: 'Sita Sharma',
        email: 'sita.sharma@gmail.com',
        items: [{ name: 'Baltra Orion 5L Aluminium Pressure Cooker', quantity: 1, price: 2850 }],
        subtotal: 2850,
        vat: 371,
        total: 3221,
        status: 'Delivered'
      },
      {
        orderId: 'KLAY-482119',
        date: '2026-12-30 03:45 PM',
        customer: 'Aarav Shrestha',
        email: 'aarav.s@gmail.com',
        items: [
          { name: 'Thimi Ceramics Handcrafted Bowl Set (Set of 4)', quantity: 2, price: 1850 },
          { name: 'Baltra Fast 1.8L Stainless Steel Electric Kettle', quantity: 1, price: 1650 }
        ],
        subtotal: 5350,
        vat: 696,
        total: 6046,
        status: 'Shipped'
      },
      {
        orderId: 'KLAY-482132',
        date: '2027-01-01 09:15 AM',
        customer: 'Nabin Maharjan',
        email: 'nabin.m@gmail.com',
        items: [{ name: 'Baltra Dream Deluxe 3.6L Automatic Rice Cooker', quantity: 1, price: 4450 }],
        subtotal: 4450,
        vat: 579,
        total: 5029,
        status: 'Pending'
      }
    ];
    saveJson(ORDERS_KEY, seeded);
    return seeded;
  }

  function getInquiries() {
    const existing = loadJson(INQUIRIES_KEY, null);
    if (Array.isArray(existing)) return existing;
    const seeded = [
      {
        id: 'inq-1',
        name: 'reesuu',
        email: 'reesuuuh@gmail.com',
        subject: 'Order delivery & warranty query',
        message: 'Hi! Could you confirm the delivery time and warranty details for my recent order?',
        date: '2027-01-01',
        status: 'Unread'
      }
    ];
    saveJson(INQUIRIES_KEY, seeded);
    return seeded;
  }

  function syncLegacySeedDataOnce() {
    try {
      if (localStorage.getItem(SYNC_FLAG_KEY)) return;

      // Replace old seeded demo senders (Pratiksha / Ramesh) with reesuu
      const inq = loadJson(INQUIRIES_KEY, null);
      if (Array.isArray(inq)) {
        const filtered = inq.filter(
          (m) =>
            m.email !== 'pratiksha@gmail.com' &&
            m.email !== 'ramesh.thapa@gmail.com'
        );
        if (filtered.length !== inq.length) {
          if (filtered.length === 0) {
            filtered.push({
              id: 'inq-1',
              name: 'reesuu',
              email: 'reesuuuh@gmail.com',
              subject: 'Order delivery & warranty query',
              message: 'Hi! Could you confirm the delivery time and warranty details for my recent order?',
              date: '2027-01-01',
              status: 'Unread'
            });
          }
          saveJson(INQUIRIES_KEY, filtered);
        }
      }

      // Ensure customers from existing orders appear in Registered Customers
      const orders = getOrders();
      const customers = getCustomers();
      const seenEmails = new Set(customers.map((c) => (c.email || '').toLowerCase()));
      let changed = false;
      orders.forEach((o) => {
        const email = (o.email || '').trim();
        const key = email.toLowerCase();
        if (email && !seenEmails.has(key)) {
          seenEmails.add(key);
          customers.push({
            name: o.customer || 'Customer',
            email,
            role: 'Customer',
            joined: (o.date || '2027-01-01').slice(0, 10)
          });
          changed = true;
        }
      });
      if (changed) saveJson(CUSTOMERS_KEY, customers);

      localStorage.setItem(SYNC_FLAG_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  function getCustomers() {
    const existing = loadJson(CUSTOMERS_KEY, null);
    if (Array.isArray(existing)) return existing;
    const seeded = [
      { name: 'Sita Sharma', email: 'sita.sharma@gmail.com', role: 'Customer', joined: '2026-11-12' },
      { name: 'Aarav Shrestha', email: 'aarav.s@gmail.com', role: 'Customer', joined: '2026-12-03' },
      { name: 'Nabin Maharjan', email: 'nabin.m@gmail.com', role: 'Customer', joined: '2026-12-18' }
    ];
    saveJson(CUSTOMERS_KEY, seeded);
    return seeded;
  }

  /* ==================== TAB NAVIGATION ==================== */
  function switchTab(tabId) {
    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.admin-panel-section').forEach((section) => {
      section.hidden = section.id !== 'tab-' + tabId;
    });
    const meta = TAB_META[tabId] || TAB_META.overview;
    document.getElementById('adminPageTitle').textContent = meta[0];
    document.getElementById('adminPageSubtitle').textContent = meta[1];
    document.getElementById('adminSidebar')?.classList.remove('open');
  }

  /* ==================== RENDERERS ==================== */
  function renderOverview() {
    const products = getProducts();
    const orders = getOrders();
    const inquiries = getInquiries();
    const customers = getCustomers();

    const lowStockItems = products.filter((p) => Number(p.stock ?? 25) <= 5);
    const pendingCount = orders.filter((o) => (o.status || 'Pending') === 'Pending').length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    document.getElementById('kpiTotalProducts').textContent = String(products.length);
    document.getElementById('kpiLowStock').textContent = String(lowStockItems.length);
    document.getElementById('kpiLowStockNote').textContent =
      lowStockItems.length === 0 ? 'All items well stocked' : 'Stock at 5 or below';
    document.getElementById('kpiTotalOrders').textContent = String(orders.length);
    document.getElementById('kpiPendingOrders').textContent = `${pendingCount} pending`;
    document.getElementById('kpiTotalRevenue').textContent = formatNPR(revenue);

    document.getElementById('navProductsCount').textContent = String(products.length);
    document.getElementById('navOrdersCount').textContent = String(orders.length);
    document.getElementById('navInquiriesCount').textContent = String(
      inquiries.filter((i) => i.status === 'Unread').length
    );
    document.getElementById('navCustomersCount').textContent = String(customers.length);

    // Recent orders
    const recentBody = document.getElementById('overviewOrdersBody');
    recentBody.innerHTML = orders
      .slice(0, 5)
      .map((o) => {
        const st = o.status || 'Pending';
        return `
          <tr>
            <td><strong>${escapeHtml(o.orderId)}</strong></td>
            <td>${escapeHtml(o.customer || 'Guest')}</td>
            <td>${formatNPR(o.total)}</td>
            <td><span class="status-pill ${st.toLowerCase()}">${escapeHtml(st)}</span></td>
          </tr>
        `;
      })
      .join('');

    // Stock alerts
    const alertBox = document.getElementById('overviewStockAlerts');
    if (lowStockItems.length === 0) {
      alertBox.innerHTML = `
        <div class="admin-empty-state">
          All ${products.length} products currently have healthy stock levels (&gt; 5 units).
        </div>
      `;
    } else {
      alertBox.innerHTML = lowStockItems
        .slice(0, 5)
        .map((p) => {
          const st = Number(p.stock) === 0 ? 'out-of-stock' : 'low-stock';
          const label = Number(p.stock) === 0 ? 'Out of stock' : `${p.stock} left`;
          return `
            <div class="admin-quick-item">
              <div>
                <strong>${escapeHtml(p.name)}</strong>
                <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(p.brand)}</div>
              </div>
              <span class="status-pill ${st}">${escapeHtml(label)}</span>
            </div>
          `;
        })
        .join('');
    }
  }

  function renderProducts() {
    const query = (document.getElementById('adminProductSearch')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('adminCategoryFilter')?.value || '';
    let list = getProducts();

    if (query) {
      list = list.filter((p) =>
        `${p.name} ${p.brand} ${p.id} ${p.category}`.toLowerCase().includes(query)
      );
    }
    if (cat) {
      list = list.filter((p) => p.category === cat);
    }

    const tbody = document.getElementById('adminProductsBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="admin-empty-state">No products match your search.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((p) => {
        const stock = Number(p.stock ?? 25);
        const cls = stock === 0 ? 'out-of-stock' : stock <= 5 ? 'low-stock' : 'in-stock';
        const stockText = stock === 0 ? 'Out of Stock' : `${stock} in stock`;
        return `
          <tr>
            <td>
              <div class="admin-product-cell">
                <img src="${escapeHtml(toAdminImageSrc(p.image))}" alt="" class="admin-product-thumb" />
                <div>
                  <div class="admin-product-name">${escapeHtml(p.name)}</div>
                  <div class="admin-product-id">ID: ${escapeHtml(p.id)}</div>
                </div>
              </div>
            </td>
            <td>${escapeHtml(CATEGORY_LABELS[p.category] || p.category)}</td>
            <td>${escapeHtml(p.brand)}</td>
            <td><strong>${formatNPR(p.price)}</strong></td>
            <td><span class="status-pill ${cls}">${escapeHtml(stockText)}</span></td>
            <td>
              <div class="admin-row-actions">
                <button type="button" class="admin-action-btn" data-edit-product="${escapeHtml(p.id)}">Edit</button>
                <button type="button" class="admin-action-btn danger" data-delete-product="${escapeHtml(p.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-edit-product]').forEach((btn) => {
      btn.addEventListener('click', () => openProductModal(btn.dataset.editProduct));
    });
    tbody.querySelectorAll('[data-delete-product]').forEach((btn) => {
      btn.addEventListener('click', () => deleteProduct(btn.dataset.deleteProduct));
    });
  }

  function renderOrders() {
    const statusFilter = document.getElementById('adminOrderStatusFilter')?.value || '';
    let orders = getOrders();
    if (statusFilter) {
      orders = orders.filter((o) => (o.status || 'Pending') === statusFilter);
    }

    const tbody = document.getElementById('adminOrdersBody');
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="admin-empty-state">No orders found.</td></tr>';
      return;
    }

    const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    tbody.innerHTML = orders
      .map((o) => {
        const curStatus = o.status || 'Pending';
        const itemsSummary = (o.items || [])
          .map((i) => `${i.quantity}× ${i.name}`)
          .join(', ');
        return `
          <tr>
            <td><strong>${escapeHtml(o.orderId)}</strong></td>
            <td>${escapeHtml(o.date || '')}</td>
            <td>
              <div><strong>${escapeHtml(o.customer || 'Guest')}</strong></div>
              <div class="admin-product-id">${escapeHtml(o.email || '')}</div>
            </td>
            <td style="max-width:260px;font-size:0.82rem;color:var(--text-muted);">${escapeHtml(itemsSummary)}</td>
            <td><strong>${formatNPR(o.total)}</strong></td>
            <td>
              <select class="admin-select" data-order-status="${escapeHtml(o.orderId)}">
                ${statuses
                  .map(
                    (s) =>
                      `<option value="${s}" ${s === curStatus ? 'selected' : ''}>${s}</option>`
                  )
                  .join('')}
              </select>
            </td>
            <td>
              <div class="admin-row-actions">
                <button type="button" class="admin-action-btn danger" data-delete-order="${escapeHtml(o.orderId)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-order-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const all = getOrders().map((o) =>
          o.orderId === sel.dataset.orderStatus ? { ...o, status: sel.value } : o
        );
        saveJson(ORDERS_KEY, all);
        renderOverview();
        showToast(`Order ${sel.dataset.orderStatus} marked as ${sel.value}.`);
      });
    });

    tbody.querySelectorAll('[data-delete-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const orderId = btn.dataset.deleteOrder;
        if (!window.confirm(`Delete order ${orderId}?`)) return;
        const remaining = getOrders().filter((o) => o.orderId !== orderId);
        saveJson(ORDERS_KEY, remaining);
        renderOrders();
        renderOverview();
        showToast(`Order ${orderId} deleted.`);
      });
    });
  }

  function renderInquiries() {
    const list = getInquiries();
    const tbody = document.getElementById('adminInquiriesBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="admin-empty-state">No customer messages yet.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map((m) => {
        const cls = m.status === 'Read' ? 'read' : 'unread';
        return `
          <tr>
            <td>
              <div><strong>${escapeHtml(m.name)}</strong></div>
              <div class="admin-product-id">${escapeHtml(m.email)}</div>
            </td>
            <td style="max-width:340px;">
              <div><strong>${escapeHtml(m.subject)}</strong></div>
              <div style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(m.message)}</div>
            </td>
            <td>${escapeHtml(m.date || '')}</td>
            <td><span class="status-pill ${cls}">${escapeHtml(m.status || 'Unread')}</span></td>
            <td>
              <div class="admin-row-actions">
                <button type="button" class="admin-action-btn" data-toggle-inq="${escapeHtml(m.id)}">
                  ${m.status === 'Read' ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button type="button" class="admin-action-btn danger" data-delete-inq="${escapeHtml(m.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-toggle-inq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = getInquiries().map((m) =>
          m.id === btn.dataset.toggleInq
            ? { ...m, status: m.status === 'Read' ? 'Unread' : 'Read' }
            : m
        );
        saveJson(INQUIRIES_KEY, updated);
        renderInquiries();
        renderOverview();
      });
    });

    tbody.querySelectorAll('[data-delete-inq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = getInquiries().filter((m) => m.id !== btn.dataset.deleteInq);
        saveJson(INQUIRIES_KEY, updated);
        renderInquiries();
        renderOverview();
        showToast('Message removed.');
      });
    });
  }

  function renderCustomers() {
    const list = getCustomers();
    const tbody = document.getElementById('adminCustomersBody');
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="admin-empty-state">No registered customers yet.</td></tr>';
      return;
    }

    tbody.innerHTML = list
      .map(
        (c, idx) => `
      <tr>
        <td><strong>${escapeHtml(c.name)}</strong></td>
        <td>${escapeHtml(c.email)}</td>
        <td><span class="status-pill in-stock">${escapeHtml(c.role || 'Customer')}</span></td>
        <td>${escapeHtml(c.joined || '')}</td>
        <td>
          <div class="admin-row-actions">
            <button type="button" class="admin-action-btn" data-edit-customer="${idx}">Edit</button>
            <button type="button" class="admin-action-btn danger" data-delete-customer="${idx}">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join('');

    tbody.querySelectorAll('[data-edit-customer]').forEach((btn) => {
      btn.addEventListener('click', () => openCustomerModal(Number(btn.dataset.editCustomer)));
    });
    tbody.querySelectorAll('[data-delete-customer]').forEach((btn) => {
      btn.addEventListener('click', () => deleteCustomer(Number(btn.dataset.deleteCustomer)));
    });
  }

  /* ==================== CUSTOMER CRUD MODAL ==================== */
  function openCustomerModal(index) {
    const list = getCustomers();
    const customer = list[index];
    if (!customer) return;
    document.getElementById('custEditIndex').value = String(index);
    document.getElementById('custName').value = customer.name || '';
    document.getElementById('custEmail').value = customer.email || '';
    document.getElementById('custRole').value = customer.role || 'Customer';
    document.getElementById('custJoined').value = customer.joined || '';
    document.getElementById('customerFormModal').hidden = false;
  }

  function closeCustomerModal() {
    const modal = document.getElementById('customerFormModal');
    if (modal) modal.hidden = true;
  }

  function handleSaveCustomer(e) {
    e.preventDefault();
    const index = Number(document.getElementById('custEditIndex').value);
    const list = getCustomers();
    const target = list[index];
    if (!target) return;

    const oldEmail = (target.email || '').toLowerCase();
    const updatedCustomer = {
      ...target,
      name: document.getElementById('custName').value.trim(),
      email: document.getElementById('custEmail').value.trim(),
      role: document.getElementById('custRole').value,
      joined: document.getElementById('custJoined').value.trim()
    };

    list[index] = updatedCustomer;
    saveJson(CUSTOMERS_KEY, list);

    // Sync active storefront session if editing the currently signed-in user
    const activeUser = loadJson(USER_KEY, null);
    if (activeUser && (activeUser.email || '').toLowerCase() === oldEmail) {
      saveJson(USER_KEY, {
        ...activeUser,
        name: updatedCustomer.name,
        email: updatedCustomer.email,
        role: updatedCustomer.role
      });
    }

    closeCustomerModal();
    renderCustomers();
    renderOverview();
    showToast(`Customer "${updatedCustomer.name}" updated.`);
  }

  function deleteCustomer(index) {
    const list = getCustomers();
    const target = list[index];
    if (!target) return;
    if (!window.confirm(`Remove "${target.name}" (${target.email}) from the website?`)) return;

    const oldEmail = (target.email || '').toLowerCase();
    list.splice(index, 1);
    saveJson(CUSTOMERS_KEY, list);

    // Sign out active storefront session if deleting the currently signed-in user
    const activeUser = loadJson(USER_KEY, null);
    if (activeUser && (activeUser.email || '').toLowerCase() === oldEmail) {
      localStorage.removeItem(USER_KEY);
    }

    renderCustomers();
    renderOverview();
    showToast(`Customer "${target.name}" removed.`);
  }

  /* ==================== PRODUCT CRUD MODAL ==================== */
  function openProductModal(productId = null) {
    const modal = document.getElementById('productFormModal');
    const form = document.getElementById('adminProductForm');
    form.reset();

    if (productId) {
      const prod = getProducts().find((p) => p.id === productId);
      if (!prod) return;
      document.getElementById('productFormTitle').textContent = 'Edit Product';
      document.getElementById('prodEditId').value = prod.id;
      document.getElementById('prodName').value = prod.name || '';
      document.getElementById('prodCategory').value = prod.category || 'pressure-cooker';
      document.getElementById('prodBrand').value = prod.brand || 'Baltra';
      document.getElementById('prodPrice').value = String(prod.price || 0);
      document.getElementById('prodStock').value = String(prod.stock ?? 25);
      document.getElementById('prodBadge').value = prod.badge || '';
      document.getElementById('prodImage').value = prod.image || '';
      document.getElementById('prodSpecs').value = prod.specs || '';
      document.getElementById('prodDesc').value = prod.description || '';
    } else {
      document.getElementById('productFormTitle').textContent = 'Add New Product';
      document.getElementById('prodEditId').value = '';
      document.getElementById('prodStock').value = '20';
      document.getElementById('prodImage').value = 'assets/images/baltra/fast_kettle_baltra.jpg';
    }
    modal.hidden = false;
  }

  function closeProductModal() {
    document.getElementById('productFormModal').hidden = true;
  }

  function handleSaveProduct(e) {
    e.preventDefault();
    const editId = document.getElementById('prodEditId').value.trim();
    const payload = {
      name: document.getElementById('prodName').value.trim(),
      category: document.getElementById('prodCategory').value,
      brand: document.getElementById('prodBrand').value,
      price: Math.max(1, Number(document.getElementById('prodPrice').value) || 1),
      stock: Math.max(0, Number(document.getElementById('prodStock').value) || 0),
      badge: document.getElementById('prodBadge').value.trim(),
      image: document.getElementById('prodImage').value.trim() || 'assets/images/KLAY_hero.png',
      specs: document.getElementById('prodSpecs').value.trim(),
      description: document.getElementById('prodDesc').value.trim()
    };

    const products = getProducts();
    if (editId) {
      const updated = products.map((p) => (p.id === editId ? { ...p, ...payload } : p));
      saveProducts(updated);
      showToast('Product updated and synced to Shop.');
    } else {
      const newId = 'item-' + Date.now().toString().slice(-5);
      products.unshift({ id: newId, productId: newId, ...payload });
      saveProducts(products);
      showToast('New product added to Shop.');
    }

    closeProductModal();
    renderAll();
  }

  function deleteProduct(productId) {
    const target = getProducts().find((p) => p.id === productId);
    if (!target) return;
    if (!window.confirm(`Delete "${target.name}" from the catalog?`)) return;
    const updated = getProducts().filter((p) => p.id !== productId);
    saveProducts(updated);
    renderAll();
    showToast('Product removed from catalog.');
  }

  function renderAll() {
    renderOverview();
    renderProducts();
    renderOrders();
    renderInquiries();
    renderCustomers();
  }

  /* ==================== BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    syncLegacySeedDataOnce();
    renderAll();

    document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jumpTab));
    });

    document.getElementById('adminMenuToggle')?.addEventListener('click', () => {
      document.getElementById('adminSidebar')?.classList.toggle('open');
    });

    document.getElementById('topbarAddProductBtn')?.addEventListener('click', () => openProductModal(null));
    document.getElementById('closeProductFormBtn')?.addEventListener('click', closeProductModal);
    document.getElementById('cancelProductFormBtn')?.addEventListener('click', closeProductModal);
    document.getElementById('productFormModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'productFormModal') closeProductModal();
    });
    document.getElementById('adminProductForm')?.addEventListener('submit', handleSaveProduct);

    document.getElementById('closeCustomerFormBtn')?.addEventListener('click', closeCustomerModal);
    document.getElementById('cancelCustomerFormBtn')?.addEventListener('click', closeCustomerModal);
    document.getElementById('customerFormModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'customerFormModal') closeCustomerModal();
    });
    document.getElementById('adminCustomerForm')?.addEventListener('submit', handleSaveCustomer);

    document.getElementById('adminProductSearch')?.addEventListener('input', renderProducts);
    document.getElementById('adminCategoryFilter')?.addEventListener('change', renderProducts);
    document.getElementById('adminOrderStatusFilter')?.addEventListener('change', renderOrders);

    document.getElementById('resetProductsBtn')?.addEventListener('click', () => {
      if (!window.confirm('Reset catalog back to the original 60 default products?')) return;
      localStorage.removeItem(PRODUCTS_OVERRIDE_KEY);
      renderAll();
      showToast('Catalog reset to 60 default products.');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        closeCustomerModal();
      }
    });
  });
})();
