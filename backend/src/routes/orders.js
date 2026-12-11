import { Router } from 'express';

function getCartId(req) {
  return req.headers['x-cart-id']?.toString().trim() || 'default';
}

export function createOrdersRouter(store) {
  const router = Router();

  router.get('/', (_req, res) => {
    const orders = store.getOrders();
    res.json({ orders });
  });

  router.get('/:id', (req, res) => {
    const order = store.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json({ order });
  });

  router.post('/', (req, res) => {
    const result = store.placeOrder(getCartId(req), req.body || {});
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.status(result.status).json({ order: result.data });
  });

  return router;
}
