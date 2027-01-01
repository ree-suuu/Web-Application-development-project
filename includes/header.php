<?php
/**
 * Shared Header & Sticky Navigation Template
 * Included at the top of every page in Klay Store (D2 Frontend).
 * Note: Database & PHP session integration will be added in the next stage.
 */
$pageTitle = $pageTitle ?? 'KLAY — Kitchen Utensils & Appliances';
$activePage = $activePage ?? '';
$extraCss = $extraCss ?? [];

function isNavActive(string $current, string $target): string {
    return $current === $target ? 'nav-link active' : 'nav-link';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?php echo htmlspecialchars($pageTitle); ?></title>
  <link rel="icon" type="image/svg+xml" href="assets/images/favicon.svg" />
  <link rel="stylesheet" href="assets/css/index.css" />
  <link rel="stylesheet" href="assets/css/App.css" />
  <link rel="stylesheet" href="assets/css/Navbar.css" />
  <link rel="stylesheet" href="assets/css/Footer.css" />
  <link rel="stylesheet" href="assets/css/CartDrawer.css" />
  <link rel="stylesheet" href="assets/css/QuantityModal.css" />
  <link rel="stylesheet" href="assets/css/CheckoutBillModal.css" />
  <link rel="stylesheet" href="assets/css/Toast.css" />
  <link rel="stylesheet" href="assets/css/d2-modal.css" />
  <?php foreach ($extraCss as $cssFile): ?>
  <link rel="stylesheet" href="assets/css/<?php echo htmlspecialchars($cssFile); ?>" />
  <?php endforeach; ?>
</head>
<body>
  <div class="app-layout">
    <!-- Global Navigation Bar -->
    <header class="navbar-header">
      <div class="navbar-container">
        <!-- Brand Logo -->
        <a href="index.php" class="navbar-logo" id="navbarLogo">
          <img src="assets/images/KLAY_hero.png" alt="KLAY Utensils" class="navbar-logo-img" />
        </a>

        <!-- Navigation Links -->
        <nav class="navbar-links" id="navbarLinks" aria-label="Main navigation">
          <a href="index.php" class="<?php echo isNavActive($activePage, 'home'); ?>">Home</a>
          <a href="about.php" class="<?php echo isNavActive($activePage, 'about'); ?>">About Us</a>
          <a href="shop.php" class="<?php echo isNavActive($activePage, 'shop'); ?>">Shop</a>
          <a href="contact.php" class="<?php echo isNavActive($activePage, 'contact'); ?>">Contact</a>

          <!-- Mobile Auth & Cart Section -->
          <div class="mobile-auth-section mobile-only">
            <button type="button" class="mobile-cart-toggle-btn" data-open-cart>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span>View Cart</span>
              <span class="mobile-cart-count js-cart-count">0</span>
            </button>

            <div id="mobileAuthContainer">
              <a href="login.php" class="login-btn mobile-login-btn">Login / Register</a>
            </div>
          </div>
        </nav>

        <!-- Right side actions (Cart Button + Profile/Login + Hamburger) -->
        <div class="navbar-actions">
          <button
            type="button"
            class="navbar-cart-btn"
            data-open-cart
            aria-label="View shopping cart"
            title="Shopping Cart"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span class="cart-badge-count js-cart-badge" style="display: none;">0</span>
          </button>

          <!-- User Profile Dropdown (populated by JS when signed in) -->
          <div id="desktopAuthContainer">
            <a href="login.php" class="login-btn desktop-only">Login</a>
          </div>

          <!-- Mobile hamburger toggle -->
          <button
            type="button"
            class="hamburger-btn"
            id="hamburgerBtn"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
            aria-controls="navbarLinks"
          >
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Page Content -->
    <main class="main-content">
