# Shopify ZIP Price Estimator App

A production-ready Shopify App that estimates shipping prices dynamically based on the customer's ZIP code on the product page. Built using the latest **Shopify CLI v4+** and **React Router v7** (formerly Remix app template).

---

## Project Overview

This Shopify App embeds a beautiful, responsive, and accessible ZIP Code Price Estimator widget onto product pages. Customers enter their ZIP code to check the shipping price immediately without reloading the page. Requests are proxied securely through the Shopify App Proxy to the backend endpoint, which verifies proxy signatures and returns calculated prices.

---

## Features

- **Responsive & Premium UI**: Features glassmorphism, HSL color palettes, responsive flex layouts, and smooth transition animations.
- **Robust Client Validation**: Trims input, restricts inputs strictly to numeric values, rejects invalid zip lengths, disables double submissions, and prevents concurrent requests.
- **Secure App Proxy Interface**: Resolves CORS issues by securely proxying storefront AJAX requests through Shopify.
- **Backend Verification**: Validates App Proxy query signatures to prevent unauthorized endpoint spamming.
- **A11y/Accessibility Compliant**: Natively keyboard navigatable, supports focus outlines, and has explicit `role="status"` and `role="alert"` live-regions for assistive technologies.

---

## Architecture

```
Storefront Customer
    │
    ▼ (Enters numeric ZIP, presses Check Price or Enter)
Storefront JS Widget (zip-widget.js)
    │
    ▼ (AJAX call to App Proxy URL: /apps/zip-price-checker?zip=...)
Shopify Platform (App Proxy Router)
    │
    ▼ (Authenticates & forwards signed request to backend)
App Server (app/routes/api.check-price.jsx)
    │
    ▼ (Validates signature & evaluates pricing rules)
JSON Response { success: true, zip, price, ... }
    │
    ▼ (Returned via App Proxy back to client)
Storefront JS Widget (Renders Estimated Shipping Price)
```

---

## Folder Structure

```
zip-cost-estimator/
├── app/
│   ├── routes/
│   │   ├── api.check-price.jsx          # Backend endpoint evaluating ZIP cost
│   │   └── app._index.jsx               # App home admin dashboard
│   ├── shopify.server.js                # App credentials and session setups
│   └── routes.js                        # React Router flat-routes loader
├── extensions/
│   └── zip-price-widget/
│       ├── assets/
│       │   ├── zip-widget.js            # Storefront widget Javascript logic
│       │   └── zip-widget.css           # Storefront widget CSS styling
│       ├── blocks/
│       │   └── zip_price_checker.liquid # Liquid theme app extension block
│       └── shopify.extension.toml       # Theme extension settings
├── shopify.app.zip-cost-estimator.toml  # Shopify App config (dev)
├── shopify.app.toml                     # Shopify App config (production)
└── package.json
```

---

## Pricing Logic & ZIP Mappings

Pricing is calculated dynamically on the server using the following rules:

| ZIP Code | Shipping Price |
| :--- | :--- |
| **75028** | $1499 |
| **10001** | $1699 |
| **90210** | $1799 |
| **Any Other Numeric ZIP** | $1299 (Default) |

---

## Installation & Setup

### Requirements

- **Node.js**: `v20.12.0+`
- **Shopify CLI**: `v4.0.0+`
- **Shopify Partner Account** & **Development Store**

### Step 1: Install Dependencies

Run the following command inside the project root:
```bash
npm install
```

### Step 2: Run Local Development Server

Run the development command which launches your app, sets up local tunnels, and syncs extensions:
```bash
shopify app dev
```

### Step 3: Enable the Theme App Extension

1. In your Shopify Development Store Admin, click on **Online Store** -> **Themes**.
2. Click **Customize** on your active theme.
3. Select **Products** -> **Default Product** from the top page dropdown.
4. On the left sidebar, click **Add Block** or **Add Section** and search for **ZIP Cost Estimator**.
5. Position the block on the product page and click **Save**.

---

## How to Test

1. Navigate to any product page on your store.
2. Locate the **ZIP Cost Estimator** widget.
3. Test the following edge cases:
   - **Empty input**: Leave the input blank and click *Check Price*. A warning "Please enter a ZIP code." will display.
   - **Non-numeric input**: Enter letters or symbols (e.g. `ABC12`) and click *Check Price*. A warning "Please enter a valid numeric ZIP code (3 to 10 digits)." will display.
   - **Invalid length**: Enter a single digit (e.g. `9`) and click *Check Price*. An validation error will display.
   - **ZIP 75028**: Enter `75028` and click *Check Price*. Widget shows **$1499**.
   - **ZIP 10001**: Enter `10001` and click *Check Price*. Widget shows **$1699**.
   - **ZIP 90210**: Enter `90210` and click *Check Price*. Widget shows **$1799**.
   - **ZIP 110001** (or any other 3-10 digit numeric ZIP): Enter `110001` and click *Check Price*. Widget shows **$1299**.
4. Observe the button disables, changes to `Checking...`, and updates without refreshing the storefront page.

---

## Future Improvements

- **Database-driven rates**: Cache zip-to-price mapping values in the Prisma database rather than hardcoding in the API.
- **Multilingual localization**: Translate widget text elements using Shopify's theme locales file.
- **Metafield integration**: Allow merchants to configure default pricing thresholds dynamically within the app settings dashboard.
