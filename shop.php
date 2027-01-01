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

$brands = [
  ['name' => 'Baltra', 'logo' => 'assets/images/baltra/baltra.png'],
  ['name' => 'Hawkins', 'logo' => 'assets/images/hawkins/hawkins.png'],
  ['name' => 'Diamond', 'logo' => 'assets/images/diamond/diamond.png'],
  ['name' => 'Wega', 'logo' => 'assets/images/wega/wega.png'],
  ['name' => 'Bagmati', 'logo' => 'assets/images/bagmati/bagmati.png'],
  ['name' => 'GEM', 'logo' => 'assets/images/gem/gem.png'],
  ['name' => 'Thimi Ceramics', 'logo' => 'assets/images/ceramics/ceramics.png'],
  ['name' => 'Famous Steel', 'logo' => 'assets/images/famous/famous.png'],
];

$materials = [
  ['id' => 'stainless-steel', 'label' => 'Stainless Steel'],
  ['id' => 'aluminium', 'label' => 'Aluminium Cookware'],
  ['id' => 'terracotta-clay', 'label' => 'Terracotta & Ceramic'],
  ['id' => 'induction-base', 'label' => 'Induction Compatible'],
  ['id' => 'insulated-plastic', 'label' => 'Insulated / BPA-Free'],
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
    <aside class="shop-sidebar-column" id="shopSidebarColumn">
      <div class="filter-sidebar-backdrop" id="shopFilterBackdrop" style="display:none;" aria-hidden="true"></div>
      <div class="filter-sidebar-card" id="shopSidebarPanel" aria-label="Product Filters">
        <!-- Sidebar Header with Clear All -->
        <div class="filter-sidebar-header">
          <h3 class="filter-sidebar-title">
            <span>Filters</span>
            <span class="mobile-filter-badge" id="activeFilterBadge" style="display:none;">0</span>
          </h3>
          <div class="filter-header-right">
            <button type="button" class="filter-clear-all-btn" id="shopResetFiltersBtn" style="display:none;">Clear All</button>
            <button type="button" class="filter-mobile-close-btn" id="shopSidebarCloseBtn" aria-label="Close filters">&#x2715;</button>
          </div>
        </div>

        <!-- SECTION 1: PRICE -->
        <div class="filter-section">
          <button type="button" class="filter-section-header" data-toggle-section="price" aria-expanded="true">
            <span>Price (Rs.)</span>
            <span class="filter-chevron-icon expanded">&#9660;</span>
          </button>
          <div class="filter-section-body" data-section-body="price">
            <div class="price-slider-wrapper">
              <div class="price-slider-track"></div>
              <div class="price-slider-range" id="shopPriceSliderRange" style="left:0%;width:100%;"></div>
              <input
                type="range"
                id="shopPriceMinSlider"
                min="300"
                max="6000"
                step="50"
                value="300"
                class="price-range-input"
                aria-label="Minimum price slider"
              />
              <input
                type="range"
                id="shopPriceMaxSlider"
                min="300"
                max="6000"
                step="50"
                value="6000"
                class="price-range-input"
                aria-label="Maximum price slider"
              />
            </div>

            <form class="price-inputs-row" id="shopPriceForm">
              <input
                type="number"
                id="shopPriceMinInput"
                min="300"
                max="6000"
                value="300"
                class="price-number-input"
                aria-label="Minimum price in Rs"
              />
              <span class="price-separator">&mdash;</span>
              <input
                type="number"
                id="shopPriceMaxInput"
                min="300"
                max="6000"
                value="6000"
                class="price-number-input"
                aria-label="Maximum price in Rs"
              />
              <button type="submit" class="price-ok-btn">OK</button>
            </form>
          </div>
        </div>

        <!-- SECTION 2: KITCHEN CATEGORIES -->
        <div class="filter-section">
          <button type="button" class="filter-section-header" data-toggle-section="category" aria-expanded="true">
            <span>Kitchen Category</span>
            <span class="filter-chevron-icon expanded">&#9660;</span>
          </button>
          <div class="filter-section-body" data-section-body="category">
            <div class="filter-options-list">
              <?php foreach ($categories as $cat): ?>
                <label class="filter-option-label">
                  <input
                    type="checkbox"
                    class="filter-checkbox"
                    data-filter-category="<?php echo htmlspecialchars($cat['id']); ?>"
                  />
                  <span class="filter-option-name"><?php echo htmlspecialchars($cat['label']); ?></span>
                  <span class="filter-option-count" data-count-category="<?php echo htmlspecialchars($cat['id']); ?>">(0)</span>
                </label>
              <?php endforeach; ?>
            </div>
          </div>
        </div>

        <!-- SECTION 3: BRANDS (With Logos) -->
        <div class="filter-section">
          <button type="button" class="filter-section-header" data-toggle-section="brand" aria-expanded="true">
            <span>Brands</span>
            <span class="filter-chevron-icon expanded">&#9660;</span>
          </button>
          <div class="filter-section-body" data-section-body="brand">
            <div class="filter-options-list">
              <?php foreach ($brands as $b): ?>
                <label class="filter-option-label brand-filter-item">
                  <input
                    type="checkbox"
                    class="filter-checkbox"
                    data-filter-brand="<?php echo htmlspecialchars($b['name']); ?>"
                  />
                  <div class="brand-filter-logo-box">
                    <img
                      src="<?php echo htmlspecialchars($b['logo']); ?>"
                      alt="<?php echo htmlspecialchars($b['name']); ?>"
                      class="brand-filter-logo-img"
                      onerror="this.parentElement.style.display='none'"
                    />
                  </div>
                  <span class="filter-option-name"><?php echo htmlspecialchars($b['name']); ?></span>
                  <span class="filter-option-count" data-count-brand="<?php echo htmlspecialchars($b['name']); ?>">(0)</span>
                </label>
              <?php endforeach; ?>
            </div>
          </div>
        </div>

        <!-- SECTION 4: MATERIAL & BUILD -->
        <div class="filter-section">
          <button type="button" class="filter-section-header" data-toggle-section="material" aria-expanded="true">
            <span>Material &amp; Build</span>
            <span class="filter-chevron-icon expanded">&#9660;</span>
          </button>
          <div class="filter-section-body" data-section-body="material">
            <div class="filter-options-list">
              <?php foreach ($materials as $mat): ?>
                <label class="filter-option-label">
                  <input
                    type="checkbox"
                    class="filter-checkbox"
                    data-filter-material="<?php echo htmlspecialchars($mat['id']); ?>"
                  />
                  <span class="filter-option-name"><?php echo htmlspecialchars($mat['label']); ?></span>
                  <span class="filter-option-count" data-count-material="<?php echo htmlspecialchars($mat['id']); ?>">(0)</span>
                </label>
              <?php endforeach; ?>
            </div>
          </div>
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
