import { Router } from 'express';

export function createProductsRouter(store) {
  const router = Router();

  router.get('/', (req, res) => {
    const products = store.getProducts(req.query);
    res.json({ products, count: products.length });
  });

  router.get('/categories', (_req, res) => {
    const categories = store.getCategories();
    res.json({ categories });
  });

  router.get('/:id', (req, res) => {
    const product = store.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ product });
  });

  return router;
}
