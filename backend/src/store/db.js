import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRODUCTS_SEED_PATH = path.join(__dirname, '..', 'data', 'products.json');
const DEFAULT_STATE_PATH = path.join(__dirname, '..', 'data', 'state.json');

const PROMO_CODES = {
  PKART10: { code: 'PKART10', type: 'percent', value: 10, label: '10% off subtotal' },
  SAVE20: { code: 'SAVE20', type: 'flat', value: 20, minSubtotal: 100, label: '$20 off orders $100+' },
  FREESHIP: { code: 'FREESHIP', type: 'freeship', value: 0, label: 'Free shipping' },
};

const FREE_SHIPPING_THRESHOLD = 99;
const STANDARD_SHIPPING_FEE = 7.99;
const TAX_RATE = 0.08;

function roundMoney(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function createStore(statePath = DEFAULT_STATE_PATH) {
  const seedProducts = JSON.parse(fs.readFileSync(PRODUCTS_SEED_PATH, 'utf-8'));

  function loadState() {
    if (!fs.existsSync(statePath)) {
      const initial = {
        products: structuredClone(seedProducts),
        carts: {},
        orders: [],
      };
      saveState(initial);
      return initial;
    }
    const raw = fs.readFileSync(statePath, 'utf-8');
    return JSON.parse(raw);
  }

  function saveState(state) {
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf-8');
  }

  function resetState() {
    const fresh = {
      products: structuredClone(seedProducts),
      carts: {},
      orders: [],
    };
    saveState(fresh);
    return fresh;
  }

  function calculateTotals(items, promoCodeInput = '') {
    const subtotal = roundMoney(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    );
    const code = (promoCodeInput || '').trim().toUpperCase();
    const promo = PROMO_CODES[code] || null;

    let discount = 0;
    let promoApplied = null;
    let promoError = null;

    if (code) {
      if (!promo) {
        promoError = `Invalid promo code "${code}". Try PKART10, SAVE20, or FREESHIP.`;
      } else if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        promoError = `Promo code ${code} requires a subtotal of at least $${promo.minSubtotal}.`;
      } else {
        promoApplied = promo;
        if (promo.type === 'percent') {
          discount = roundMoney((subtotal * promo.value) / 100);
        } else if (promo.type === 'flat') {
          discount = Math.min(subtotal, promo.value);
        }
      }
    }

    const discountedSubtotal = Math.max(0, roundMoney(subtotal - discount));
    const hasFreeShipPromo = promoApplied?.type === 'freeship';
    const shipping =
      items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD || hasFreeShipPromo
        ? 0
        : STANDARD_SHIPPING_FEE;
    const tax = roundMoney(discountedSubtotal * TAX_RATE);
    const total = roundMoney(discountedSubtotal + shipping + tax);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      itemCount,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping:
        items.length === 0 || shipping === 0
          ? 0
          : roundMoney(Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal)),
      promoCode: promoApplied ? promoApplied.code : '',
      promoLabel: promoApplied ? promoApplied.label : null,
      promoError,
    };
  }

  function getOrCreateCart(state, cartId) {
    if (!state.carts[cartId]) {
      state.carts[cartId] = { items: [], promoCode: '' };
    }
    return state.carts[cartId];
  }

  function hydrateCartResponse(state, cartId) {
    const cart = getOrCreateCart(state, cartId);
    const productMap = new Map(state.products.map((p) => [p.id, p]));

    const hydratedItems = [];
    for (const entry of cart.items) {
      const product = productMap.get(entry.productId);
      if (!product || product.stock <= 0) continue;
      const clampedQty = Math.min(entry.quantity, product.stock);
      if (clampedQty <= 0) continue;
      hydratedItems.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        originalPrice: product.originalPrice,
        image: product.image,
        accentColor: product.accentColor,
        stock: product.stock,
        quantity: clampedQty,
        lineTotal: roundMoney(product.price * clampedQty),
      });
    }

    const totals = calculateTotals(hydratedItems, cart.promoCode);
    return {
      cartId,
      items: hydratedItems,
      ...totals,
    };
  }

  return {
    resetState,
    getProducts(filters = {}) {
      const state = loadState();
      let list = [...state.products];

      const { q, category, sort, minPrice, maxPrice } = filters;

      if (category && category !== 'All') {
        list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }

      if (q && q.trim()) {
        const query = q.trim().toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query) ||
            p.shortDescription.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query)
        );
      }

      if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        list = list.filter((p) => p.price >= Number(minPrice));
      }
      if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        list = list.filter((p) => p.price <= Number(maxPrice));
      }

      switch (sort) {
        case 'price-asc':
          list.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          list.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          list.sort((a, b) => b.rating - a.rating);
          break;
        default:
          break;
      }

      return list;
    },

    getCategories() {
      const state = loadState();
      const counts = state.products.reduce((acc, product) => {
        acc[product.category] = (acc[product.category] || 0) + 1;
        return acc;
      }, {});
      return [
        { name: 'All', count: state.products.length },
        ...Object.entries(counts).map(([name, count]) => ({ name, count })),
      ];
    },

    getProductById(id) {
      const state = loadState();
      return state.products.find((p) => p.id === id) || null;
    },

    getCart(cartId = 'default') {
      const state = loadState();
      return hydrateCartResponse(state, cartId);
    },

    addToCart(cartId = 'default', productId, quantity = 1) {
      const state = loadState();
      const product = state.products.find((p) => p.id === productId);
      if (!product) {
        return { error: 'Product not found', status: 404 };
      }
      const qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        return { error: 'Quantity must be a positive integer', status: 400 };
      }
      if (product.stock < 1) {
        return { error: `${product.name} is currently out of stock`, status: 409 };
      }

      const cart = getOrCreateCart(state, cartId);
      const existing = cart.items.find((item) => item.productId === productId);
      const nextQty = (existing ? existing.quantity : 0) + qty;

      if (nextQty > product.stock) {
        return {
          error: `Only ${product.stock} unit(s) of ${product.name} available in stock`,
          status: 409,
        };
      }

      if (existing) {
        existing.quantity = nextQty;
      } else {
        cart.items.push({ productId, quantity: qty });
      }

      saveState(state);
      return { data: hydrateCartResponse(state, cartId), status: 200 };
    },

    updateCartItem(cartId = 'default', productId, quantity) {
      const state = loadState();
      const cart = getOrCreateCart(state, cartId);
      const qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 0) {
        return { error: 'Quantity must be a non-negative integer', status: 400 };
      }

      if (qty === 0) {
        cart.items = cart.items.filter((item) => item.productId !== productId);
        saveState(state);
        return { data: hydrateCartResponse(state, cartId), status: 200 };
      }

      const product = state.products.find((p) => p.id === productId);
      if (!product) {
        return { error: 'Product not found', status: 404 };
      }
      if (qty > product.stock) {
        return {
          error: `Only ${product.stock} unit(s) of ${product.name} available in stock`,
          status: 409,
        };
      }

      const existing = cart.items.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity = qty;
      } else {
        cart.items.push({ productId, quantity: qty });
      }

      saveState(state);
      return { data: hydrateCartResponse(state, cartId), status: 200 };
    },

    removeCartItem(cartId = 'default', productId) {
      const state = loadState();
      const cart = getOrCreateCart(state, cartId);
      cart.items = cart.items.filter((item) => item.productId !== productId);
      saveState(state);
      return { data: hydrateCartResponse(state, cartId), status: 200 };
    },

    clearCart(cartId = 'default') {
      const state = loadState();
      state.carts[cartId] = { items: [], promoCode: '' };
      saveState(state);
      return { data: hydrateCartResponse(state, cartId), status: 200 };
    },

    applyPromo(cartId = 'default', promoCode = '') {
      const state = loadState();
      const cart = getOrCreateCart(state, cartId);
      const trimmed = (promoCode || '').trim().toUpperCase();
      const hydrated = hydrateCartResponse(state, cartId);
      const preview = calculateTotals(hydrated.items, trimmed);

      if (trimmed && preview.promoError) {
        return { error: preview.promoError, status: 400 };
      }

      cart.promoCode = trimmed;
      saveState(state);
      return { data: hydrateCartResponse(state, cartId), status: 200 };
    },

    placeOrder(cartId = 'default', payload = {}) {
      const state = loadState();
      const { customer, paymentMethod = 'Card', promoCode } = payload;

      if (!customer || typeof customer !== 'object') {
        return { error: 'Customer shipping details are required', status: 400 };
      }

      const requiredFields = ['fullName', 'email', 'phone', 'address', 'city', 'postalCode'];
      for (const field of requiredFields) {
        if (!customer[field] || !String(customer[field]).trim()) {
          return { error: `Missing required shipping field: ${field}`, status: 400 };
        }
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(String(customer.email).trim())) {
        return { error: 'Please enter a valid email address', status: 400 };
      }

      const cart = getOrCreateCart(state, cartId);
      const itemsSource =
        Array.isArray(payload.items) && payload.items.length > 0 && cart.items.length === 0
          ? payload.items
          : cart.items;

      if (!itemsSource || itemsSource.length === 0) {
        return { error: 'Your cart is empty. Add items before placing an order.', status: 400 };
      }

      const orderItems = [];
      for (const entry of itemsSource) {
        const product = state.products.find((p) => p.id === entry.productId);
        if (!product) {
          return { error: `Product ${entry.productId} no longer exists`, status: 404 };
        }
        const qty = Number(entry.quantity);
        if (!Number.isInteger(qty) || qty < 1) {
          return { error: `Invalid quantity for ${product.name}`, status: 400 };
        }
        if (product.stock < qty) {
          return {
            error: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
            status: 409,
          };
        }
        orderItems.push({
          productId: product.id,
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.image,
          quantity: qty,
          lineTotal: roundMoney(product.price * qty),
        });
      }

      const activePromo = promoCode !== undefined ? promoCode : cart.promoCode;
      const totals = calculateTotals(orderItems, activePromo);

      // Decrement stock
      for (const item of orderItems) {
        const product = state.products.find((p) => p.id === item.productId);
        product.stock -= item.quantity;
      }

      const orderNumber = `PK-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(
        10 + Math.random() * 90
      )}`;

      const estimatedDelivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString(
        'en-US',
        { month: 'short', day: 'numeric', year: 'numeric' }
      );

      const order = {
        id: orderNumber,
        orderNumber,
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
        estimatedDelivery,
        paymentMethod,
        customer: {
          fullName: String(customer.fullName).trim(),
          email: String(customer.email).trim(),
          phone: String(customer.phone).trim(),
          address: String(customer.address).trim(),
          city: String(customer.city).trim(),
          postalCode: String(customer.postalCode).trim(),
        },
        items: orderItems,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        tax: totals.tax,
        total: totals.total,
        promoCode: totals.promoCode,
      };

      state.orders.unshift(order);
      state.carts[cartId] = { items: [], promoCode: '' };
      saveState(state);

      return { data: order, status: 201 };
    },

    getOrders() {
      const state = loadState();
      return state.orders;
    },

    getOrderById(id) {
      const state = loadState();
      return state.orders.find((o) => o.id === id) || null;
    },
  };
}
