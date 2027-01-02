<?php
$pageTitle = 'Contact — KLAY Kitchen Utensils & Appliances';
$activePage = 'contact';
$extraCss = ['Pages.css'];
require __DIR__ . '/includes/header.php';
?>

<div class="page-container">
  <div class="page-header">
    <h1>Get in Touch with KLAY</h1>
    <p>Questions about product availability, bulk utensil orders, or warranty support? Contact our team.</p>
  </div>

  <div class="contact-wrapper">
    <div class="contact-info-panel">
      <div class="info-item">
        <span class="info-label">01</span>
        <div>
          <h4>Store Location</h4>
          <p>KLAY Kitchenware &amp; Appliances, Main Commercial Arcade</p>
        </div>
      </div>

      <div class="info-item">
        <span class="info-label">02</span>
        <div>
          <h4>Customer Support</h4>
          <p>support@klaystore.com</p>
        </div>
      </div>

      <div class="info-item">
        <span class="info-label">03</span>
        <div>
          <h4>Phone Support</h4>
          <p>+977 01-4455660 / +977 9801234567</p>
        </div>
      </div>

      <div class="store-note">
        <h5>Customer Service Hours:</h5>
        <p>Sunday - Friday: 9:00 AM - 7:00 PM. We reply to digital inquiries within 24 business hours.</p>
      </div>
    </div>

    <div class="contact-form-panel">
      <div class="success-message" id="contactSuccess" hidden>
        <h3>Thank you, <span id="contactSuccessName">Friend</span>!</h3>
        <p>Your message has been received. We'll reply shortly.</p>
        <button type="button" class="btn btn-primary" id="contactResetBtn">
          Send another message
        </button>
      </div>

      <form id="contactForm" class="contact-form">
        <div class="form-group">
          <label for="name">Your Name</label>
          <input type="text" id="name" name="name" placeholder="e.g. Jane Doe" required />
        </div>

        <div class="form-group">
          <label for="email">Email Address</label>
          <input type="email" id="email" name="email" placeholder="jane@example.com" required />
        </div>

        <div class="form-group">
          <label for="subject">Subject</label>
          <input type="text" id="subject" name="subject" placeholder="Utensil inquiry, care instructions..." required />
        </div>

        <div class="form-group">
          <label for="message">Message</label>
          <textarea id="message" name="message" rows="4" placeholder="Write your note here..." required></textarea>
        </div>

        <button type="submit" class="btn btn-primary">Send Message</button>
      </form>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
