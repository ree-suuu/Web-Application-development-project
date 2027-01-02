<?php
$pageTitle = 'Order Receipt — KLAY';
$activePage = '';
$extraCss = ['Pages.css'];
require __DIR__ . '/includes/header.php';
?>

<div class="page-container" style="max-width:640px;margin:2.5rem auto;">
  <div class="policy-content-card" id="standaloneBillContainer">
    <!-- Populated by app.js from the most recent demo checkout order -->
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
