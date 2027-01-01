<?php
/**
 * Shared Footer, Cart Drawer, Modals & Scripts Template
 * Included at the bottom of every page in Klay Store (D2 Frontend).
 */
?>
    </main>

    <!-- Global Footer -->
    <footer class="footer-section">
      <div class="footer-container">
        <div class="footer-col brand-col">
          <div class="footer-logo">KLAY</div>
          <p class="footer-desc">
            Kitchen utensils, cookware, and trusted home appliances built for everyday cooking.
          </p>
        </div>

        <div class="footer-col">
          <h4>Navigation</h4>
          <ul>
            <li><a href="index.php">Home</a></li>
            <li><a href="shop.php">Shop Appliances</a></li>
            <li><a href="about.php">About KLAY</a></li>
            <li><a href="contact.php">Contact Support</a></li>
            <li><a href="admin/index.php">Admin Panel</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Top Categories</h4>
          <ul>
            <li><a href="shop.php?category=pressure-cooker">Pressure Cookers</a></li>
            <li><a href="shop.php?category=electric-kettle">Electric Kettles</a></li>
            <li><a href="shop.php?category=rice-cooker">Rice Cookers</a></li>
            <li><a href="shop.php?category=mixer">Mixer Grinders</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Store Service</h4>
          <p class="footer-hours">Sunday - Friday: 9:00 AM - 7:00 PM</p>
          <p class="footer-hours">Saturday: 10:00 AM - 5:00 PM</p>
          <p class="footer-location">
            Authorized retailer for Baltra, Hawkins, Diamond, Wega, Gems, Bagmati, Thimi Ceramics, and Famous Steel.
          </p>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="footer-bottom-content">
          <p>&copy; <?php echo date('Y'); ?> KLAY Utensils &amp; Appliances. All rights reserved.</p>
          <div class="footer-legal-links">
            <a href="privacy.php">Privacy Policy</a>
            <span class="legal-sep">|</span>
            <a href="terms.php">Terms &amp; Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  </div>

  <!-- Slide-out Cart Drawer -->
  <div class="cart-drawer-backdrop" id="cartDrawerBackdrop" hidden>
    <div class="cart-drawer-panel" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div class="cart-drawer-header">
        <div class="cart-header-title">
          <h3>Your Shopping Cart</h3>
          <span class="cart-item-pill" id="cartDrawerCount">0 items</span>
        </div>
        <button type="button" class="cart-close-btn" id="closeCartBtn" aria-label="Close cart">&times;</button>
      </div>

      <div class="cart-drawer-body" id="cartDrawerBody">
        <!-- Populated dynamically by app.js -->
      </div>

      <div class="cart-drawer-footer" id="cartDrawerFooter" style="display: none;">
        <div class="cart-subtotal-row">
          <span>Subtotal</span>
          <strong id="cartSubtotalAmount">Rs. 0</strong>
        </div>
        <p class="cart-tax-note">VAT (13%) and delivery options calculated at checkout.</p>
        <div class="cart-footer-actions">
          <button type="button" class="btn btn-primary cart-checkout-btn" id="checkoutBtn">
            Proceed to Checkout &rarr;
          </button>
          <button type="button" class="btn btn-secondary cart-clear-btn" id="clearCartBtn">
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Quantity Selector Modal -->
  <div class="qty-modal-backdrop" id="qtyModalBackdrop" hidden>
    <div class="qty-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="qtyModalTitle">
      <button type="button" class="qty-modal-close" id="closeQtyModalBtn" aria-label="Close quantity selector">&times;</button>
      <div class="qty-modal-body">
        <div class="qty-modal-product-preview">
          <img id="qtyModalImage" src="" alt="" class="qty-modal-img" />
          <div class="qty-modal-info">
            <span class="qty-modal-brand" id="qtyModalBrand"></span>
            <h3 id="qtyModalTitle"></h3>
            <p class="qty-modal-unit-price" id="qtyModalPrice"></p>
          </div>
        </div>

        <div class="qty-selector-row">
          <label for="qtyInput">Quantity</label>
          <div class="qty-stepper">
            <button type="button" class="qty-step-btn" id="qtyDecreaseBtn" aria-label="Decrease quantity">&minus;</button>
            <input type="number" id="qtyInput" class="qty-number-input" value="1" min="1" max="99" />
            <button type="button" class="qty-step-btn" id="qtyIncreaseBtn" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <div class="qty-subtotal-preview">
          <span>Item Subtotal</span>
          <strong id="qtySubtotalText">Rs. 0</strong>
        </div>

        <button type="button" class="btn btn-primary qty-confirm-btn" id="confirmAddToCartBtn">
          Add to Cart
        </button>
      </div>
    </div>
  </div>

  <!-- Checkout Bill Modal -->
  <div class="checkout-bill-overlay" id="billModalBackdrop" hidden>
    <div class="checkout-bill-card" role="dialog" aria-modal="true" aria-label="Order Bill &amp; Payment">
      <button type="button" class="bill-close-btn" id="closeBillModalBtn" aria-label="Close Bill">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
      <div id="billReceiptContent" style="display:flex;flex-direction:column;overflow:hidden;min-height:0;">
        <!-- Populated dynamically by app.js -->
      </div>
    </div>
  </div>

  <!-- Toast Notification -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <!-- Static Product Catalog & Frontend Logic -->
  <script src="assets/js/products-data.js"></script>
  <script src="assets/js/qr-generator.js"></script>
  <script src="assets/js/app.js"></script>
</body>
</html>
