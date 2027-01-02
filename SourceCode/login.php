<?php
$pageTitle = 'Login / Register — KLAY Kitchen Utensils & Appliances';
$activePage = 'login';
$extraCss = ['Login.css'];
require __DIR__ . '/includes/header.php';
?>

<div class="crextio-page-wrapper">
  <!-- Already logged in state (toggled by app.js) -->
  <div class="already-logged-card" id="alreadyLoggedCard" hidden>
    <div class="already-avatar-badge" id="alreadyAvatarBadge">K</div>
    <h2 id="alreadyNameHeading">Welcome Back!</h2>
    <p class="already-email-text" id="alreadyEmailText"></p>
    <p class="already-desc">
      Your KLAY account is active in demo mode. Your profile initial is shown in the top navbar.
    </p>
    <div class="already-actions">
      <a href="shop.php" class="crextio-submit-btn">Explore Utensil Shop</a>
      <button type="button" class="btn-auth-outline" id="alreadyLogoutBtn">Sign Out &amp; Switch Account</button>
    </div>
  </div>

  <!-- Split Card Login / Register -->
  <div class="crextio-card-container register-mode" id="authCardContainer">
    <div class="crextio-form-column">
      <div class="crextio-form-inner">
        <div class="crextio-top-bar">
          <div class="crextio-mode-pill-toggle">
            <button type="button" class="mode-toggle-chip active" data-auth-mode="register">Create Account</button>
            <button type="button" class="mode-toggle-chip" data-auth-mode="signin">Sign In</button>
          </div>
        </div>

        <div class="crextio-header-text">
          <h1 class="crextio-title" id="authTitle">Create an account</h1>
          <p class="crextio-subtitle" id="authSubtitle">
            Sign up and get access to genuine Nepali cookware &amp; fast delivery
          </p>
        </div>

        <div class="crextio-alert error" id="authAlertBox" role="alert" hidden></div>

        <form id="klayAuthForm" class="crextio-form">
          <div class="crextio-field" id="authNameField">
            <label for="auth-name">Full name</label>
            <input type="text" id="auth-name" name="name" class="crextio-pill-input" placeholder="e.g. Rishu Prajapati" />
          </div>

          <div class="crextio-field">
            <label for="auth-email">Email</label>
            <input type="email" id="auth-email" name="email" class="crextio-pill-input" placeholder="e.g. yourname@gmail.com" required />
          </div>

          <div class="crextio-field">
            <label for="auth-password">Password</label>
            <input type="password" id="auth-password" name="password" class="crextio-pill-input" placeholder="••••••••••••" required minlength="6" />
          </div>

          <div class="crextio-field" id="authConfirmField">
            <label for="auth-confirmPassword">Retype password</label>
            <input type="password" id="auth-confirmPassword" name="confirmPassword" class="crextio-pill-input" placeholder="••••••••••••" minlength="6" />
          </div>

          <button type="submit" class="crextio-submit-btn" id="authSubmitBtn">Submit</button>
        </form>

        <p style="font-size:0.78rem;color:var(--text-muted);margin-top:1rem;text-align:center;">
          D2 demo authentication uses local browser storage. PHP/MySQL authentication will be connected in the next stage.
        </p>
      </div>
    </div>

    <div class="crextio-picture-column">
      <div class="picture-inner-wrapper">
        <img src="assets/images/slay_with_klay.png" alt="Slay with KLAY" class="slay-klay-hero-img" />
      </div>
    </div>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
