# pKart + AI Debugger — Minimal Prompt

Use this prompt with any LLM to build **pKart** with a built-in **AI Debugger**:

```text
Build a responsive, interactive e-commerce web app named pKart using Node.js + Express (backend) and React + Vite (frontend), with a built-in AI Debugger.

Requirements:
1. Backend (Node + Express):
   - REST APIs for products (search, category filter, sort), cart (add, update, remove, clear, promo codes), and orders (shipping validation, stock check/decrement, totals, order placement).
   - Debug endpoint (GET /api/debug/logs) returning recent API logs, errors, and state snapshots.

2. Frontend (React + Vite):
   - Responsive UI (mobile, tablet, desktop) with navbar, search, category filters, and product grid.
   - Interactive Add to Cart (quantity +/- steppers, slide-over cart drawer, live badge).
   - Interactive Place Order flow (checkout form, payment method, order confirmation receipt, order history).

3. AI Debugger:
   - Toggleable AI Debugger drawer showing live API requests/responses, runtime/validation errors, state inspector, root-cause explanations, and one-click fix/reset actions.

4. Verify:
   - Write and run backend tests, verify the frontend builds cleanly, fix any errors found, and provide commands to run locally.
```
