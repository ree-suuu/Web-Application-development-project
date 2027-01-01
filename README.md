# KLAY Store — D2 Frontend (HTML / CSS / JS / PHP Templates)

This folder contains the frontend-only implementation of **KLAY Utensils & Appliances** prepared for the **D2 Assessment** using:
- **PHP templates** (`includes/header.php`, `includes/footer.php`) for shared layout reuse
- **HTML5, CSS3, and Vanilla JavaScript** (no framework or database required)
- **Static product data** in `assets/js/products-data.js` (60 products across 10 categories)

## Structure
```
d2-frontend/
├── admin/
│   └── index.php         # Admin dashboard (overview, products, orders, messages, customers)
├── includes/
│   ├── header.php        # Shared HTML head + sticky navigation bar
│   └── footer.php        # Shared footer, cart drawer, modals, toast & scripts
├── assets/
│   ├── css/              # Design system & page stylesheets
│   ├── js/
│   │   ├── products-data.js  # 60 static products (no DB needed)
│   │   ├── app.js            # Storefront filters, search, cart, modals, demo auth & bill
│   │   └── admin.js          # Admin CRUD, order statuses, messages & customers
│   └── images/           # Brand logos, hero banners & product photography
├── index.php             # Home page
├── shop.php              # Shop catalog with filters, search & detail modal
├── about.php             # Brand story & heritage page
├── contact.php           # Store info & contact form (client-side demo)
├── login.php             # Login / Register UI (localStorage demo auth)
├── privacy.php           # Privacy Policy
├── terms.php             # Terms & Conditions
└── bill.php              # Printable order receipt page
```

## How to Run Locally
With PHP installed:
```bash
cd d2-frontend
php -S localhost:8000
```
Then open `http://localhost:8000/index.php` in your browser.

## Next Stage (PHP / MySQL Integration)
- Add `includes/db.php` for PDO/MySQL connection
- Replace `assets/js/products-data.js` reads with SQL queries on the `products` table
- Replace `localStorage` demo auth and checkout with PHP `$_SESSION` auth and MySQL `orders` tables
# Web-Application-development-project
