<?php
$pageTitle = 'KLAY — Kitchen Utensils & Appliances';
$activePage = 'home';
$extraCss = ['Home.css'];

$trustedBrands = [
  ['name' => 'BALTRA', 'brand' => 'Baltra', 'logo' => 'assets/images/baltra/baltra.png'],
  ['name' => 'HAWKINS', 'brand' => 'Hawkins', 'logo' => 'assets/images/hawkins/hawkins.png'],
  ['name' => 'GEMS', 'brand' => 'GEM', 'logo' => 'assets/images/gem/gem.png'],
  ['name' => 'DIAMOND', 'brand' => 'Diamond', 'logo' => 'assets/images/diamond/diamond.png'],
  ['name' => 'WEGA', 'brand' => 'Wega', 'logo' => 'assets/images/wega/wega.png'],
  ['name' => 'BAGMATI', 'brand' => 'Bagmati', 'logo' => 'assets/images/bagmati/bagmati.png'],
  ['name' => 'CERAMICS', 'brand' => 'Thimi Ceramics', 'logo' => 'assets/images/ceramics/ceramics.png'],
  ['name' => 'FAMOUS', 'brand' => 'Famous Steel', 'logo' => 'assets/images/famous/famous.png'],
];

$bestSellers = [
  [
    'name' => 'Baltra Non-Stick Granite Kadai with Lid',
    'price' => 'Rs. 3,250',
    'brand' => 'Baltra',
    'badge' => 'Best Seller',
    'material' => 'Granite Coated Non-Stick',
    'image' => 'assets/images/baltra/kadai_baltra.png',
    'category' => 'pressure-cooker',
  ],
  [
    'name' => 'Diamond Induction Base Stainless Steel Pressure Cooker (5L)',
    'price' => 'Rs. 3,850',
    'brand' => 'Diamond',
    'badge' => 'Cookware',
    'material' => 'Food-Grade Stainless Steel',
    'image' => 'assets/images/diamond/induction_pressure_cooker_diamond.jpg',
    'category' => 'pressure-cooker',
  ],
  [
    'name' => 'Baltra Readycook Pro Infrared Induction Cooker',
    'price' => 'Rs. 5,450',
    'brand' => 'Baltra',
    'badge' => 'Induction',
    'material' => 'Crystal Glass & Copper Coil',
    'image' => 'assets/images/baltra/readycook_induction_baltra.jpg',
    'category' => 'electric-kettle',
  ],
  [
    'name' => 'Baltra Fast 1.8L Stainless Steel Electric Kettle',
    'price' => 'Rs. 1,650',
    'brand' => 'Baltra',
    'badge' => 'Fast Boil',
    'material' => 'Food-Grade Stainless Steel',
    'image' => 'assets/images/baltra/fast_kettle_baltra.jpg',
    'category' => 'electric-kettle',
  ],
  [
    'name' => 'Baltra Dream Deluxe Automatic Drum Rice Cooker',
    'price' => 'Rs. 4,450',
    'brand' => 'Baltra',
    'badge' => 'Appliances',
    'material' => 'Anodized Non-Stick Pot',
    'image' => 'assets/images/baltra/dream_dlx_ricecooker_baltra.jpg',
    'category' => 'rice-cooker',
  ],
  [
    'name' => 'Baltra Nilofer High-Velocity Table Fan (BF-121)',
    'price' => 'Rs. 2,850',
    'brand' => 'Baltra',
    'badge' => 'Cooling',
    'material' => 'Aerodynamic Cooling Blades',
    'image' => 'assets/images/baltra/tablefan_baltra.jpg',
    'category' => 'fan',
  ],
];

require __DIR__ . '/includes/header.php';
?>

<div class="home-page">
  <!-- Hero Section -->
  <section class="hero-banner">
    <img src="assets/images/KLAY_hero.png" alt="KLAY kitchen utensils" />
  </section>

  <!-- Intro & Explore Collection Section -->
  <section class="intro-cta-section">
    <h1 class="intro-title">Everything Your Kitchen Needs. All in One Place.</h1>
    <p class="intro-subtitle">
      From everyday essentials to thoughtful kitchen upgrades, discover products that make every moment in the kitchen better.
    </p>
    <a href="shop.php" class="btn btn-primary intro-btn">
      Explore Collection &rarr;
    </a>
  </section>

  <!-- Trusted Brands Frame -->
  <section class="trusted-brands-container">
    <h3 class="trusted-brands-heading">TRUSTED BRANDS, ALL IN ONE PLACE</h3>
    <div class="trusted-brands-grid">
      <?php foreach ($trustedBrands as $brand): ?>
        <a href="shop.php?brand=<?php echo urlencode($brand['brand']); ?>" class="brand-pill-card">
          <img
            src="<?php echo htmlspecialchars($brand['logo']); ?>"
            alt="<?php echo htmlspecialchars($brand['name']); ?>"
            class="brand-logo-img"
            onerror="this.style.display='none';"
          />
          <span class="brand-pill-name"><?php echo htmlspecialchars($brand['name']); ?></span>
        </a>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Best Sellers of All Time -->
  <section class="products-section">
    <div class="section-header">
      <h2>Best Sellers of All Time</h2>
      <p>Durable everyday cookware and kitchen appliances from authorized brand partners.</p>
    </div>

    <div class="products-grid best-sellers-grid">
      <?php foreach ($bestSellers as $prod): ?>
        <div class="product-card">
          <div class="product-image-box">
            <span class="product-tag"><?php echo htmlspecialchars($prod['badge']); ?></span>
            <img class="product-preview-image" src="<?php echo htmlspecialchars($prod['image']); ?>" alt="<?php echo htmlspecialchars($prod['name']); ?>" />
          </div>
          <div class="product-info">
            <div class="product-meta">
              <span class="product-material"><?php echo htmlspecialchars($prod['material']); ?></span>
              <span class="brand-badge-pill"><?php echo htmlspecialchars($prod['brand']); ?></span>
            </div>
            <h3 class="product-title"><?php echo htmlspecialchars($prod['name']); ?></h3>
            <div class="product-footer">
              <span class="product-price"><?php echo htmlspecialchars($prod['price']); ?></span>
              <a href="shop.php?category=<?php echo urlencode($prod['category']); ?>" class="btn-add">
                View Item
              </a>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
  </section>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
