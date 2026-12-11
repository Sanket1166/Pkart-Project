import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from './api/client';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { FilterBar } from './components/FilterBar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { OrdersModal } from './components/OrdersModal';

const EMPTY_CART = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discount: 0,
  shipping: 0,
  tax: 0,
  total: 0,
  freeShippingThreshold: 99,
  amountToFreeShipping: 99,
  promoCode: '',
  promoLabel: null,
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([{ name: 'All', count: 0 }]);
  const [cart, setCart] = useState(EMPTY_CART);
  const [orders, setOrders] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [busyAction, setBusyAction] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const data = await api.getProducts({
        q: searchQuery,
        category: selectedCategory,
        sort: sortBy,
      });
      setProducts(data.products || []);
    } catch (err) {
      showToast(err.message || 'Failed to load products', 'error');
    } finally {
      setLoadingProducts(false);
    }
  }, [searchQuery, selectedCategory, sortBy, showToast]);

  const fetchInitialMeta = useCallback(async () => {
    try {
      const [catData, cartData, ordersData] = await Promise.all([
        api.getCategories(),
        api.getCart(),
        api.getOrders(),
      ]);
      setCategories(catData.categories || []);
      setCart(cartData);
      setOrders(ordersData.orders || []);
    } catch (err) {
      showToast(err.message || 'Unable to connect to pKart server', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    fetchInitialMeta();
  }, [fetchInitialMeta]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const cartQtyMap = useMemo(() => {
    const map = new Map();
    for (const item of cart.items) {
      map.set(item.productId, item.quantity);
    }
    return map;
  }, [cart.items]);

  const handleAddToCart = async (productId, quantity = 1) => {
    setBusyAction(true);
    try {
      const updated = await api.addToCart(productId, quantity);
      setCart(updated);
      const addedItem = updated.items.find((i) => i.productId === productId);
      showToast(`Added ${addedItem ? addedItem.name : 'item'} to cart`);
      return true;
    } catch (err) {
      showToast(err.message, 'error');
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateQuantity = async (productId, quantity) => {
    setBusyAction(true);
    try {
      const updated = await api.updateCartQuantity(productId, quantity);
      setCart(updated);
      if (quantity === 0) {
        showToast('Item removed from cart');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRemoveItem = async (productId) => {
    setBusyAction(true);
    try {
      const updated = await api.removeFromCart(productId);
      setCart(updated);
      showToast('Removed item from cart');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleClearCart = async () => {
    setBusyAction(true);
    try {
      const updated = await api.clearCart();
      setCart(updated);
      showToast('Cart cleared');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handleApplyPromo = async (code) => {
    setBusyAction(true);
    try {
      const updated = await api.applyPromo(code);
      setCart(updated);
      if (updated.promoCode) {
        showToast(`Promo ${updated.promoCode} applied!`);
      } else {
        showToast('Promo code cleared');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePlaceOrder = async (orderPayload) => {
    setBusyAction(true);
    try {
      const res = await api.placeOrder(orderPayload);
      setConfirmedOrder(res.order);
      setCheckoutOpen(false);
      setCartOpen(false);
      const [freshCart, freshOrders] = await Promise.all([api.getCart(), api.getOrders()]);
      setCart(freshCart);
      setOrders(freshOrders.orders || []);
      await fetchProducts();
      showToast(`Order ${res.order.orderNumber} placed!`);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCopyPromo = async (code) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Clipboard may be restricted; toast still informs user.
    }
    showToast(`Promo code ${code} copied — apply it in your cart!`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cart.itemCount}
        ordersCount={orders.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onResetFilters={handleResetFilters}
      />

      <main className="container" style={{ flex: 1 }}>
        <HeroBanner
          onCopyPromo={handleCopyPromo}
          onExploreDeals={() => setSelectedCategory('Electronics')}
        />

        <FilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalResults={products.length}
        />

        {loadingProducts ? (
          <div className="empty-state">
            <p>Loading pKart catalog...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No products match your search</h3>
            <p>Try clearing your filters or searching for another keyword.</p>
            <button type="button" className="btn-primary" onClick={handleResetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="product-grid" aria-label="Products">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cartQuantity={cartQtyMap.get(product.id) || 0}
                busy={busyAction}
                onAddToCart={handleAddToCart}
                onUpdateQuantity={handleUpdateQuantity}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <strong>pKart</strong> • Built with React & Node.js Express • Promo codes:{' '}
          <code>PKART10</code>, <code>SAVE20</code>, <code>FREESHIP</code>
        </div>
      </footer>

      <ProductModal
        product={quickViewProduct}
        cartQuantity={quickViewProduct ? cartQtyMap.get(quickViewProduct.id) || 0 : 0}
        busy={busyAction}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        busy={busyAction}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onApplyPromo={handleApplyPromo}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        cart={cart}
        busy={busyAction}
        onClose={() => setCheckoutOpen(false)}
        onPlaceOrder={handlePlaceOrder}
      />

      <OrderSuccessModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onViewOrders={() => {
          setConfirmedOrder(null);
          setOrdersOpen(true);
        }}
      />

      <OrdersModal
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
      />

      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status">
          {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
