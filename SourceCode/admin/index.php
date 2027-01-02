<?php
/**
 * KLAY Store — Admin Panel (D2 Frontend Prototype)
 * Note: Uses browser localStorage + static products-data.js.
 * Will connect to PHP sessions & MySQL tables in the next stage.
 */
$categories = [
  ['id' => 'pressure-cooker', 'label' => 'Pressure Cooker'],
  ['id' => 'rice-cooker', 'label' => 'Rice Cooker'],
  ['id' => 'electric-kettle', 'label' => 'Electric Kettle'],
  ['id' => 'fan', 'label' => 'Fan'],
  ['id' => 'bucket', 'label' => 'Bucket'],
  ['id' => 'ceramics', 'label' => 'Ceramics'],
  ['id' => 'mixer', 'label' => 'Mixer Grinder'],
  ['id' => 'bottles', 'label' => 'Bottles'],
  ['id' => 'lunch-box', 'label' => 'Lunch Box'],
  ['id' => 'kitchen-rack', 'label' => 'Kitchen Rack'],
];

$brands = ['Baltra', 'Hawkins', 'Diamond', 'Wega', 'Bagmati', 'GEM', 'Thimi Ceramics', 'Famous Steel'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Panel — KLAY Store</title>
  <link rel="icon" type="image/svg+xml" href="../assets/images/favicon.svg" />
  <link rel="stylesheet" href="../assets/css/index.css" />
  <link rel="stylesheet" href="../assets/css/d2-modal.css" />
  <link rel="stylesheet" href="../assets/css/Admin.css" />
</head>
<body class="admin-body">
  <div class="admin-shell">
    <!-- Left Sidebar -->
    <aside class="admin-sidebar" id="adminSidebar">
      <div class="admin-brand">
        <a href="../index.php" class="admin-brand-link" title="Back to KLAY Store">
          <img src="../assets/images/KLAY_hero.png" alt="KLAY" class="admin-brand-logo" />
        </a>
        <span class="admin-brand-badge">Admin</span>
      </div>

      <nav class="admin-nav" aria-label="Admin navigation">
        <button type="button" class="admin-nav-btn active" data-tab="overview">
          <span class="admin-nav-label">Overview</span>
        </button>
        <button type="button" class="admin-nav-btn" data-tab="products">
          <span class="admin-nav-label">Products</span>
          <span class="admin-nav-pill" id="navProductsCount">0</span>
        </button>
        <button type="button" class="admin-nav-btn" data-tab="orders">
          <span class="admin-nav-label">Orders</span>
          <span class="admin-nav-pill" id="navOrdersCount">0</span>
        </button>
        <button type="button" class="admin-nav-btn" data-tab="inquiries">
          <span class="admin-nav-label">Messages</span>
          <span class="admin-nav-pill" id="navInquiriesCount">0</span>
        </button>
        <button type="button" class="admin-nav-btn" data-tab="customers">
          <span class="admin-nav-label">Customers</span>
          <span class="admin-nav-pill" id="navCustomersCount">0</span>
        </button>
      </nav>

      <div class="admin-sidebar-footer">
        <a href="../index.php" class="admin-store-link">&larr; Back to Storefront</a>
        <a href="../shop.php" class="admin-store-link">Preview Live Shop</a>
        <p class="admin-demo-note">D2 Prototype Mode<br />Data stored locally in browser</p>
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="admin-main">
      <header class="admin-topbar">
        <div style="display:flex;align-items:center;gap:0.85rem;">
          <button type="button" class="admin-mobile-toggle" id="adminMenuToggle" aria-label="Toggle sidebar">Menu</button>
          <div class="admin-topbar-title">
            <h1 id="adminPageTitle">Dashboard Overview</h1>
            <p id="adminPageSubtitle">Monitor store inventory, orders, and customer messages.</p>
          </div>
        </div>
        <div class="admin-topbar-actions">
          <button type="button" class="btn btn-primary" id="topbarAddProductBtn">+ Add Product</button>
        </div>
      </header>

      <main class="admin-content">
        <!-- OVERVIEW TAB -->
        <section class="admin-panel-section" id="tab-overview">
          <div class="admin-kpi-grid">
            <div class="admin-kpi-card">
              <div class="admin-kpi-label">Total Products</div>
              <div class="admin-kpi-value" id="kpiTotalProducts">0</div>
              <div class="admin-kpi-sub">Across 10 categories</div>
            </div>
            <div class="admin-kpi-card">
              <div class="admin-kpi-label">Low / Out of Stock</div>
              <div class="admin-kpi-value" id="kpiLowStock">0</div>
              <div class="admin-kpi-sub warn" id="kpiLowStockNote">Needs restocking</div>
            </div>
            <div class="admin-kpi-card">
              <div class="admin-kpi-label">Total Orders</div>
              <div class="admin-kpi-value" id="kpiTotalOrders">0</div>
              <div class="admin-kpi-sub" id="kpiPendingOrders">0 pending</div>
            </div>
            <div class="admin-kpi-card">
              <div class="admin-kpi-label">Total Revenue</div>
              <div class="admin-kpi-value" id="kpiTotalRevenue">Rs. 0</div>
              <div class="admin-kpi-sub">Includes 13% VAT</div>
            </div>
          </div>

          <div class="admin-overview-grid">
            <div class="admin-card">
              <div class="admin-card-header">
                <h2>Recent Orders</h2>
                <button type="button" class="admin-action-btn" data-jump-tab="orders">View All</button>
              </div>
              <div class="admin-table-wrap">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="overviewOrdersBody"></tbody>
                </table>
              </div>
            </div>

            <div class="admin-card">
              <div class="admin-card-header">
                <h2>Inventory Alerts</h2>
                <button type="button" class="admin-action-btn" data-jump-tab="products">Manage Stock</button>
              </div>
              <div class="admin-quick-list" id="overviewStockAlerts"></div>
            </div>
          </div>
        </section>

        <!-- PRODUCTS TAB -->
        <section class="admin-panel-section" id="tab-products" hidden>
          <div class="admin-card">
            <div class="admin-card-header">
              <h2>Product Catalog</h2>
              <div class="admin-toolbar">
                <input type="search" id="adminProductSearch" class="admin-input admin-search-input" placeholder="Search name, brand, or ID..." />
                <select id="adminCategoryFilter" class="admin-select">
                  <option value="">All Categories</option>
                  <?php foreach ($categories as $cat): ?>
                    <option value="<?php echo htmlspecialchars($cat['id']); ?>"><?php echo htmlspecialchars($cat['label']); ?></option>
                  <?php endforeach; ?>
                </select>
                <button type="button" class="admin-action-btn" id="resetProductsBtn">Reset Default 60</button>
              </div>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="adminProductsBody"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- ORDERS TAB -->
        <section class="admin-panel-section" id="tab-orders" hidden>
          <div class="admin-card">
            <div class="admin-card-header">
              <h2>Customer Orders</h2>
              <div class="admin-toolbar">
                <select id="adminOrderStatusFilter" class="admin-select">
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="adminOrdersBody"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- INQUIRIES / MESSAGES TAB -->
        <section class="admin-panel-section" id="tab-inquiries" hidden>
          <div class="admin-card">
            <div class="admin-card-header">
              <h2>Contact Messages &amp; Inquiries</h2>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject &amp; Message</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="adminInquiriesBody"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- CUSTOMERS TAB -->
        <section class="admin-panel-section" id="tab-customers" hidden>
          <div class="admin-card">
            <div class="admin-card-header">
              <h2>Registered Customers</h2>
            </div>
            <div class="admin-table-wrap">
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="adminCustomersBody"></tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>

  <!-- Add / Edit Product Modal -->
  <div class="admin-modal-backdrop" id="productFormModal" hidden role="dialog" aria-modal="true">
    <div class="admin-modal-dialog">
      <div class="admin-modal-header">
        <h3 id="productFormTitle">Add New Product</h3>
        <button type="button" class="bill-close-btn" style="position:static;" id="closeProductFormBtn" aria-label="Close">&times;</button>
      </div>
      <form id="adminProductForm">
        <input type="hidden" id="prodEditId" />
        <div class="admin-form-grid">
          <div class="admin-form-field full">
            <label for="prodName">Product Name</label>
            <input type="text" id="prodName" class="admin-input" required placeholder="e.g. Baltra Induction Cooker 2000W" />
          </div>

          <div class="admin-form-field">
            <label for="prodCategory">Category</label>
            <select id="prodCategory" class="admin-select" required>
              <?php foreach ($categories as $cat): ?>
                <option value="<?php echo htmlspecialchars($cat['id']); ?>"><?php echo htmlspecialchars($cat['label']); ?></option>
              <?php endforeach; ?>
            </select>
          </div>

          <div class="admin-form-field">
            <label for="prodBrand">Brand</label>
            <select id="prodBrand" class="admin-select" required>
              <?php foreach ($brands as $brand): ?>
                <option value="<?php echo htmlspecialchars($brand); ?>"><?php echo htmlspecialchars($brand); ?></option>
              <?php endforeach; ?>
            </select>
          </div>

          <div class="admin-form-field">
            <label for="prodPrice">Price (Rs.)</label>
            <input type="number" id="prodPrice" class="admin-input" min="1" required placeholder="2500" />
          </div>

          <div class="admin-form-field">
            <label for="prodStock">Stock Quantity</label>
            <input type="number" id="prodStock" class="admin-input" min="0" required placeholder="20" />
          </div>

          <div class="admin-form-field">
            <label for="prodBadge">Badge Label</label>
            <input type="text" id="prodBadge" class="admin-input" placeholder="e.g. Best Seller, New" />
          </div>

          <div class="admin-form-field">
            <label for="prodImage">Image Path</label>
            <input type="text" id="prodImage" class="admin-input" placeholder="assets/images/baltra/fast_kettle_baltra.jpg" />
          </div>

          <div class="admin-form-field full">
            <label for="prodSpecs">Specs (separate with | )</label>
            <input type="text" id="prodSpecs" class="admin-input" placeholder="ISI Marked | Induction Compatible | 2-Year Warranty" />
          </div>

          <div class="admin-form-field full">
            <label for="prodDesc">Description</label>
            <textarea id="prodDesc" class="admin-textarea" rows="3" placeholder="Short product description..."></textarea>
          </div>
        </div>

        <div class="admin-modal-footer">
          <button type="button" class="btn btn-secondary" id="cancelProductFormBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Product</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Edit Customer Modal -->
  <div class="admin-modal-backdrop" id="customerFormModal" hidden role="dialog" aria-modal="true">
    <div class="admin-modal-dialog">
      <div class="admin-modal-header">
        <h3>Edit Customer</h3>
        <button type="button" class="bill-close-btn" style="position:static;" id="closeCustomerFormBtn" aria-label="Close">&times;</button>
      </div>
      <form id="adminCustomerForm">
        <input type="hidden" id="custEditIndex" />
        <div class="admin-form-grid">
          <div class="admin-form-field full">
            <label for="custName">Full Name</label>
            <input type="text" id="custName" class="admin-input" required placeholder="Customer full name" />
          </div>

          <div class="admin-form-field full">
            <label for="custEmail">Email Address</label>
            <input type="email" id="custEmail" class="admin-input" required placeholder="customer@example.com" />
          </div>

          <div class="admin-form-field">
            <label for="custRole">Role</label>
            <select id="custRole" class="admin-select" required>
              <option value="Customer">Customer</option>
              <option value="VIP">VIP</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div class="admin-form-field">
            <label for="custJoined">Joined Date</label>
            <input type="text" id="custJoined" class="admin-input" placeholder="YYYY-MM-DD" />
          </div>
        </div>

        <div class="admin-modal-footer">
          <button type="button" class="btn btn-secondary" id="cancelCustomerFormBtn">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast Container -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <script src="../assets/js/products-data.js"></script>
  <script src="../assets/js/admin.js"></script>
</body>
</html>
