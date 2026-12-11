# pKart E-Commerce Web Application

A full-stack responsive and interactive e-commerce storefront built with **Node.js + Express** (backend) and **React + Vite** (frontend).

## Features

- **Product Catalog & Discovery**: 12 curated products across Electronics, Fashion, Home & Living, and Accessories with search, category tabs, price/rating sorting, and quick-view product modal.
- **Interactive Add to Cart**: Instant inline quantity steppers on product cards, slide-over cart drawer, free-shipping progress bar, item removal, and promo code support (`PKART10`, `SAVE20`, `FREESHIP`).
- **Place Order & Inventory Sync**: Full checkout modal with shipping validation, payment method selection (`Card`, `UPI`, `Cash on Delivery`), real-time stock decrement, order confirmation receipt, and Order History modal.
- **Responsive Design**: Adaptive 1–4 column product grid and mobile-friendly cart drawer and modals.

## Project Structure

- `backend/` — Express REST API (`src/server.js`, `src/app.js`, `src/store/db.js`, `src/routes/*`, `tests/api.test.js`)
- `frontend/` — React + Vite client (`src/App.jsx`, `src/api/client.js`, `src/components/*`, `public/images/*.svg`)

## Running Locally

1. **Start the Express backend** (port `5000`):
   ```bash
   cd pkart/backend
   npm install
   npm start
   ```

2. **Start the React frontend** (port `5173`, proxies `/api` to `http://localhost:5000`):
   ```bash
   cd pkart/frontend
   npm install
   npm run dev
   ```

3. **Run backend tests**:
   ```bash
   cd pkart/backend
   npm test
   ```
