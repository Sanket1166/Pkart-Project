import { describe, it, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pkart-test-'));
const testStatePath = path.join(tempDir, 'state.json');

const { app, store } = createApp({ statePath: testStatePath });

let server;
let baseUrl;

await new Promise((resolve) => {
  server = app.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
    resolve();
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(tempDir, { recursive: true, force: true });
});

beforeEach(() => {
  store.resetState();
});

async function api(route, options = {}) {
  const res = await fetch(`${baseUrl}${route}`, {
    headers: {
      'Content-Type': 'application/json',
      'x-cart-id': 'test-session',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json();
  return { status: res.status, data };
}

describe('pKart API', () => {
  it('returns health status and seeded products', async () => {
    const health = await api('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    const products = await api('/api/products');
    assert.equal(products.status, 200);
    assert.equal(products.data.count, 12);

    const electronics = await api('/api/products?category=Electronics&sort=price-asc');
    assert.equal(electronics.status, 200);
    assert.ok(electronics.data.count > 0);
    for (let i = 1; i < electronics.data.products.length; i++) {
      assert.ok(electronics.data.products[i].price >= electronics.data.products[i - 1].price);
    }
  });

  it('adds, updates, applies promo, and removes cart items', async () => {
    const addRes = await api('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: 'prod-1', quantity: 2 }),
    });
    assert.equal(addRes.status, 200);
    assert.equal(addRes.data.itemCount, 2);
    assert.equal(addRes.data.items[0].productId, 'prod-1');

    const promoRes = await api('/api/cart/promo', {
      method: 'POST',
      body: JSON.stringify({ code: 'PKART10' }),
    });
    assert.equal(promoRes.status, 200);
    assert.equal(promoRes.data.promoCode, 'PKART10');
    assert.ok(promoRes.data.discount > 0);

    const patchRes = await api('/api/cart/items/prod-1', {
      method: 'PATCH',
      body: JSON.stringify({ quantity: 1 }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.data.itemCount, 1);

    const delRes = await api('/api/cart/items/prod-1', { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.data.itemCount, 0);
  });

  it('places an order, decrements stock, and clears the cart', async () => {
    const beforeProduct = await api('/api/products/prod-4');
    const initialStock = beforeProduct.data.product.stock;

    await api('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: 'prod-4', quantity: 2 }),
    });

    const orderRes = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        paymentMethod: 'UPI',
        customer: {
          fullName: 'Priya Sharma',
          email: 'priya@example.com',
          phone: '9876543210',
          address: '42 MG Road',
          city: 'Bengaluru',
          postalCode: '560001',
        },
      }),
    });

    assert.equal(orderRes.status, 201);
    assert.ok(orderRes.data.order.orderNumber.startsWith('PK-'));
    assert.equal(orderRes.data.order.status, 'Confirmed');
    assert.equal(orderRes.data.order.items.length, 1);

    const cartAfter = await api('/api/cart');
    assert.equal(cartAfter.data.itemCount, 0);

    const afterProduct = await api('/api/products/prod-4');
    assert.equal(afterProduct.data.product.stock, initialStock - 2);

    const ordersList = await api('/api/orders');
    assert.equal(ordersList.data.orders.length, 1);
  });

  it('rejects empty cart orders and invalid email', async () => {
    const emptyOrder = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer: {
          fullName: 'Test User',
          email: 'test@example.com',
          phone: '1234567890',
          address: '1 Main St',
          city: 'Pune',
          postalCode: '411001',
        },
      }),
    });
    assert.equal(emptyOrder.status, 400);

    await api('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId: 'prod-11', quantity: 1 }),
    });

    const badEmailOrder = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer: {
          fullName: 'Test User',
          email: 'invalid-email',
          phone: '1234567890',
          address: '1 Main St',
          city: 'Pune',
          postalCode: '411001',
        },
      }),
    });
    assert.equal(badEmailOrder.status, 400);
  });
});
