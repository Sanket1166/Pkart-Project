import express from 'express';
import cors from 'cors';
import { createStore } from './store/db.js';
import { createProductsRouter } from './routes/products.js';
import { createCartRouter } from './routes/cart.js';
import { createOrdersRouter } from './routes/orders.js';

export function createApp({ statePath } = {}) {
  const app = express();
  const store = createStore(statePath);

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'pKart API' });
  });

  app.use('/api/products', createProductsRouter(store));
  app.use('/api/cart', createCartRouter(store));
  app.use('/api/orders', createOrdersRouter(store));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return { app, store };
}
