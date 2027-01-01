<?php
$pageTitle = 'Shop — KLAY Kitchen Utensils & Appliances';
$activePage = 'shop';
$extraCss = ['Pages.css', 'ShopFilterSidebar.css'];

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

$materials = [
  ['value' => '', 'label' => 'All Materials'],
  ['value' => 'stainless-steel', 'label' => 'Stainless Steel'],
  ['value' => 'aluminium', 'label' => 'Aluminium'],
  ['value' => 'terracotta-clay', 'label' => 'Terracotta / Ceramic'],
  ['value' => 'induction-base', 'label' => 'Induction Base'],
  ['value' => 'insulated-plastic', 'label' => 'Insulated / BPA-Free'],
];

require __DIR__ . '/includes/header.php';
?>

<div class="page-container shop-page-wrapper">
  <!-- Mobile Filter Toggle -->
  <div class="mobile-filter-bar">
    <button type="button" class="mobile-filter-open-btn" id="mobileFilterOpenBtn">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="4" y1="21" x2="4" y2="14"></line>
        <line x1="4" y1="10" x2="4" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12" y2="3"></line>
        <line x1="20" y1="21" x2="20" y2="16"></line>
        <line x1="20" y1="12" x2="20" y2="3"></line>
        <line x1="1" y1="14" x2="7" y2="14"></line>
        <line x1="9" y1="8" x2="15" y2="8"></line>
        <line x1="17" y1="16" x2="23" y2="16"></line>
      </svg>
      Filter &amp; Refine
    </button>
  </div>

  <div class="shop-layout-container">
    <!-- Left Column: Filter Sidebar -->
    <aside class="shop-sidebar-column">
      <div class="filter-sidebar-panel" id="shopSidebarPanel">
        <div class="filter-sidebar-header">
          <h3>Filters</h3>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <button type="button" class="filter-reset-btn" id="shopResetFiltersBtn">Reset</button>
            <button type="button" class="filter-mobile-close-btn" id="shopSidebarCloseBtn" aria-label="Close filters">&times;</button>
          </div>
        </div>

        <!-- Category Filter -->
        <div class="filter-section">
          <h4>Category</h4>
          <div class="filter-checkbox-list">
            <?php foreach ($categories as $cat): ?>
              <label class="filter-checkbox-item">
                <input type="checkbox" data-filter-category="<?php echo htmlspecialchars($cat['id']); ?>" />
                <span><?php echo htmlspecialchars($cat['label']); ?></span>
              </label>
            <?php endforeach; ?>
          </div>
        </div>

        <!-- Brand Filter -->
        <div class="filter-section">
          <h4>Brand</h4>
          <div class="filter-checkbox-list">
            <?php foreach ($brands as $brand): ?>
              <label class="filter-checkbox-item">
                <input type="checkbox" data-filter-brand="<?php echo htmlspecialchars($brand); ?>" />
                <span><?php echo htmlspecialchars($brand); ?></span>
              </label>
            <?php endforeach; ?>
          </div>
        </div>

        <!-- Max Price Filter -->
        <div class="filter-section">
          <h4>Max Price: <span id="shopPriceMaxLabel">Rs. 6,000</span></h4>
          <input type="range" id="shopPriceRange" min="300" max="6000" step="100" value="6000" style="width:100%;" />
          <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:var(--text-muted);margin-top:0.25rem;">
            <span>Rs. 300</span>
            <span>Rs. 6,000</span>
          </div>
        </div>

        <!-- Material Filter -->
        <div class="filter-section">
          <h4>Material</h4>
          <div class="filter-checkbox-list">
            <?php foreach ($materials as $idx => $mat): ?>
              <label class="filter-checkbox-item">
                <input
                  type="radio"
                  name="materialFilter"
                  value="<?php echo htmlspecialchars($mat['value']); ?>"
                  data-filter-material
                  <?php echo $idx === 0 ? 'checked' : ''; ?>
                />
                <span><?php echo htmlspecialchars($mat['label']); ?></span>
              </label>
            <?php endforeach; ?>
          </div>
        </div>

        <!-- Availability Filter -->
        <div class="filter-section">
          <h4>Availability</h4>
          <select id="shopStockSelect" class="sort-select-input" style="width:100%;">
            <option value="all">All Items</option>
            <option value="in-stock">In Stock Only</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
      </div>
    </aside>

    <!-- Right Column: Catalog Main -->
    <section class="shop-main-column">
      <!-- Top Toolbar -->
      <div class="shop-toolbar">
        <div class="shop-search-wrapper">
          <span class="shop-search-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input
            type="search"
            id="shopSearchInput"
            class="shop-search-input"
            placeholder="Search products, brands, categories..."
            aria-label="Search products"
          />
        </div>

        <div class="shop-toolbar-actions">
          <label for="shopSortSelect" class="sort-label">Sort By:</label>
          <select id="shopSortSelect" class="sort-select-input">
            <option value="featured">Featured First</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div class="shop-results-meta" id="shopResultsMeta">
        Showing <strong>60</strong> products
      </div>

      <div class="active-filters-chips-bar" id="activeFilterChips" style="display:none;"></div>

      <!-- Product Grid (populated by app.js from products-data.js) -->
      <div class="shop-grid" id="shopProductsGrid"></div>
    </section>
  </div>

  <!-- Product Detail Modal -->
  <div class="product-modal-backdrop" id="productModalBackdrop" hidden role="dialog" aria-modal="true">
    <div class="product-modal-dialog">
      <button type="button" class="product-modal-close" data-close-product-modal aria-label="Close product details">&times;</button>
      <div class="product-modal-body">
        <div class="product-modal-image-col">
          <img id="modalProductImg" src="" alt="" class="product-modal-img" />
          <span class="product-modal-badge" id="modalProductBadge"></span>
        </div>
        <div class="product-modal-details-col">
          <div class="product-modal-meta">
            <span class="brand-badge-pill" id="modalProductBrand"></span>
            <span class="product-cat-tag" id="modalProductCategory"></span>
          </div>
          <h2 class="product-modal-title" id="modalProductTitle"></h2>
          <div class="product-modal-price" id="modalProductPrice"></div>

          <div class="product-modal-desc-section">
            <h4>Product Description</h4>
            <p class="product-modal-desc" id="modalProductDesc"></p>
          </div>

          <div class="product-modal-specs-section">
            <h4>Key Features &amp; Specifications</h4>
            <div class="product-modal-specs-list" id="modalProductSpecs"></div>
          </div>

          <div class="product-modal-actions">
            <button type="button" class="btn btn-primary modal-cart-btn" id="modalAddToCartBtn">Add to Cart</button>
            <button type="button" class="btn btn-secondary modal-cancel-btn" data-close-product-modal>Back to Shop</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
