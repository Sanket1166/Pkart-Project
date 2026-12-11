const CART_ID_KEY = 'pkart_cart_session_id';

function getCartSessionId() {
  let id = localStorage.getItem(CART_ID_KEY);
  if (!id) {
    id = `pkart-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(CART_ID_KEY, id);
  }
  return id;
}

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      'x-cart-id': getCartSessionId(),
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return payload;
}

export const api = {
  getProducts({ q = '', category = 'All', sort = 'featured' } = {}) {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category && category !== 'All') params.set('category', category);
    if (sort && sort !== 'featured') params.set('sort', sort);
    const qs = params.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },

  getCategories() {
    return request('/products/categories');
  },

  getCart() {
    return request('/cart');
  },

  addToCart(productId, quantity = 1) {
    return request('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  },

  updateCartQuantity(productId, quantity) {
    return request(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  },

  removeFromCart(productId) {
    return request(`/cart/items/${productId}`, {
      method: 'DELETE',
    });
  },

  applyPromo(code) {
    return request('/cart/promo', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  clearCart() {
    return request('/cart', { method: 'DELETE' });
  },

  placeOrder(orderPayload) {
    return request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload),
    });
  },

  getOrders() {
    return request('/orders');
  },
};
