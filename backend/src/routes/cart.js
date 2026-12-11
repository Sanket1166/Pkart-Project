import { Router } from 'express';

function getCartId(req) {
  return req.headers['x-cart-id']?.toString().trim() || 'default';
}

export function createCartRouter(store) {
  const router = Router();

  router.get('/', (req, res) => {
    const cart = store.getCart(getCartId(req));
    res.json(cart);
  });

  router.post('/items', (req, res) => {
    const { productId, quantity = 1 } = req.body || {};
    const result = store.addToCart(getCartId(req), productId, quantity);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(result.status).json(result.data);
  });

  router.patch('/items/:productId', (req, res) => {
    const { quantity } = req.body || {};
    const result = store.updateCartItem(getCartId(req), req.params.productId, quantity);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.json(result.data);
  });

  router.delete('/items/:productId', (req, res) => {
    const result = store.removeCartItem(getCartId(req), req.params.productId);
    res.json(result.data);
  });

  router.post('/promo', (req, res) => {
    const { code = '' } = req.body || {};
    const result = store.applyPromo(getCartId(req), code);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.json(result.data);
  });

  router.delete('/', (req, res) => {
    const result = store.clearCart(getCartId(req));
    res.json(result.data);
  });

  return router;
}
