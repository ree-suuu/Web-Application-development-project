# KLAY Store — Web Application Development Project

**KLAY Store** is an e-commerce web application for kitchen utensils and appliances in Nepal, developed for the **Database and Website Application Development (DIG5127)** module (D2 Assessment).

It brings together **60 products** from **8 brands** across **10 categories** into a single unified catalogue with clear pricing in Nepalese Rupees (NPR), responsive layouts, client-side cart and checkout workflows, and an administrator dashboard prototype.

- **Student:** Rishu Prajapati (`26140515`)
- **Module:** Database and Website Application Development (`DIG5127`)
- **Repository:** https://github.com/ree-suuu/Web-Application-development-project

---

## Repository Structure

```text
.
├── Documents/
│   ├── RishuPrajapati_26140515_D2_Report .pdf
│   └── RishuPrajapati_26140515_D2_Website_Project_Requirements_One_Page.pdf
├── Figma_Files/
│   ├── Annotated Mock-up.fig
│   └── Wireframes and Sitemap.fig
├── SourceCode/
│   ├── admin/
│   │   └── index.php              # Admin dashboard (overview, products, orders, messages, customers)
│   ├── includes/
│   │   ├── header.php             # Shared HTML head & sticky navigation bar
│   │   └── footer.php             # Shared footer, cart drawer, modals, toast & scripts
│   ├── assets/
│   │   ├── css/                   # Design system & page-specific stylesheets
│   │   ├── js/
│   │   │   ├── products-data.js   # Static catalogue (60 products, 8 brands, 10 categories)
│   │   │   ├── app.js             # Storefront filters, search, cart, modals, demo auth & bill
│   │   │   ├── admin.js           # Admin CRUD, order statuses, messages & customers
│   │   │   └── qr-generator.js    # QR code generation for simulated digital payments
│   │   └── images/                # Brand logos, hero banners & product photography
│   ├── index.php                  # Home page
│   ├── shop.php                   # Shop catalog with search, filters, sorting & product modal
│   ├── about.php                  # Brand story & heritage page
│   ├── contact.php                # Store details & enquiry form (client-side demo)
│   ├── login.php                  # Customer Login / Register UI (localStorage demo auth)
│   ├── bill.php                   # Printable order receipt page
│   ├── privacy.php                # Privacy Policy
│   ├── terms.php                  # Terms & Conditions
│   └── README.md                  # Source-level quickstart notes
└── README.md
```

---

## Project Overview

### Key Features

#### Customer Storefront (`SourceCode/`)
- **Home (`index.php`):** Store introduction, featured brands, hero showcase, and best sellers.
- **Shop (`shop.php`):** Searchable, filterable, and sortable product catalogue with detailed product view modals.
- **Cart & Checkout:** Slide-over cart drawer with quantity updates, delivery details form, payment method selection (eSewa, Khalti, or Cash on Delivery — simulated), QR display, and printable receipt (`bill.php`).
- **About & Contact:** Brand story (`about.php`) and contact/enquiry form (`contact.php`).
- **Accounts (`login.php`):** Customer login and registration UI (client-side `localStorage` demo).
- **Legal Pages:** Privacy Policy (`privacy.php`) and Terms & Conditions (`terms.php`).

#### Admin Dashboard (`SourceCode/admin/index.php`)
- Overview metrics and stock alerts
- Product management (add, edit, delete)
- Order status management
- Customer messages and customer records management

### Catalogue Summary
- **Total Products:** 60
- **Brands (8):** Bagmati, Baltra, Diamond, Famous Steel, GEM, Hawkins, Thimi Ceramics, Wega
- **Categories (10):** `bottles`, `bucket`, `ceramics`, `electric-kettle`, `fan`, `kitchen-rack`, `lunch-box`, `mixer`, `pressure-cooker`, `rice-cooker`

### Design System
- **Palette:**
  - Terracotta: `#C86D51`
  - Sage Green: `#5F7464`
  - Oat Background: `#FAF8F5`
  - Charcoal Text: `#2D2825`
- **Typography:** `Playfair Display` (headings) paired with `Plus Jakarta Sans` (body text)

---

## Tech Stack

- **Current D2 Prototype:** PHP templates (shared header/footer includes), HTML5, CSS3, Vanilla JavaScript, `localStorage`
- **Design & Documentation:** Figma (`.fig`), PDF reports and specifications
- **Planned Next Phase (Backend):** PHP sessions, password hashing, and MySQL relational database with 8 core tables (`users`, `brands`, `categories`, `products`, `orders`, `order_items`, `payments`, `messages`)

> **Note:** The current implementation in `SourceCode/` is a **frontend prototype** with no database required. Demo sign-in, cart, orders, and messages are stored in the browser (`localStorage`), payments are simulated, and the Admin Panel does not yet enforce server-side authentication.

---

## How to Run Locally

Make sure PHP is installed, then start the built-in PHP development server from inside `SourceCode/`:

```bash
cd SourceCode
php -S localhost:8000
```

Open these URLs in your browser:
- **Storefront:** `http://localhost:8000/index.php`
- **Admin Dashboard:** `http://localhost:8000/admin/index.php`

---

## Documentation & Design Assets

- **Documents (`Documents/`):**
  - `RishuPrajapati_26140515_D2_Report .pdf` — Full D2 Website Design and Implementation Report (sitemap, wireframes, mock-ups, user journey, design decisions, and implementation screenshots).
  - `RishuPrajapati_26140515_D2_Website_Project_Requirements_One_Page.pdf` — One-page project requirements specification covering purpose, navigation, functional requirements, planned database schema, and quality goals.
- **Figma Files (`Figma_Files/`):**
  - `Wireframes and Sitemap.fig` — Sitemap and low-fidelity wireframes.
  - `Annotated Mock-up.fig` — High-fidelity annotated mock-ups of the main pages.

---

## Planned Next Stage (PHP & MySQL Integration)

- Add `SourceCode/includes/db.php` for PDO/MySQL database connectivity
- Implement the 8-table relational schema (`users`, `brands`, `categories`, `products`, `orders`, `order_items`, `payments`, `messages`)
- Replace static reads from `assets/js/products-data.js` with SQL queries
- Replace `localStorage` demo auth, cart, and checkout with PHP `$_SESSION` authentication, password hashing, role-based access control, and persistent database records
- Add server-side validation and authentication for the Admin Panel
