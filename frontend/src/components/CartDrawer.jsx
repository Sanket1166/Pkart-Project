import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart, Tag, Trash2, X } from 'lucide-react';

export function CartDrawer({
  open,
  cart,
  busy,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onApplyPromo,
  onProceedToCheckout,
}) {
  const [promoInput, setPromoInput] = useState(cart.promoCode || '');

  useEffect(() => {
    setPromoInput(cart.promoCode || '');
  }, [cart.promoCode]);

  if (!open) return null;

  const progressPct = Math.min(
    100,
    Math.round(((cart.subtotal - cart.discount) / (cart.freeShippingThreshold || 99)) * 100)
  );

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    onApplyPromo(promoInput);
  };

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>
            <ShoppingCart size={20} />
            Your Cart ({cart.itemCount})
          </h2>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {cart.items.length > 0 && (
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                disabled={busy}
                onClick={onClearCart}
              >
                Clear
              </button>
            )}
            <button type="button" className="close-btn" onClick={onClose} aria-label="Close cart">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <div className="empty-state">
              <ShoppingCart size={42} strokeWidth={1.5} />
              <h3>Your pKart bag is empty</h3>
              <p>Add some products from the catalog to start your order.</p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Browse Products
              </button>
            </div>
          ) : (
            <>
              <div className="shipping-progress">
                {cart.amountToFreeShipping > 0 ? (
                  <span>
                    Add <strong>${cart.amountToFreeShipping.toFixed(2)}</strong> more for{' '}
                    <strong>FREE shipping</strong>
                  </span>
                ) : (
                  <span>
                    You unlocked <strong>FREE shipping</strong> on this order!
                  </span>
                )}
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.max(8, progressPct)}%` }} />
                </div>
              </div>

              <div className="cart-list">
                {cart.items.map((item) => (
                  <div key={item.productId} className="cart-item">
                    <img src={item.image} alt={item.name} />
                    <div>
                      <div className="cart-item-top">
                        <div>
                          <p className="cart-item-title">{item.name}</p>
                          <span className="cart-item-price">${item.price.toFixed(2)} each</span>
                        </div>
                        <button
                          type="button"
                          className="remove-btn"
                          disabled={busy}
                          onClick={() => onRemoveItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="cart-item-bottom">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            className="qty-btn"
                            disabled={busy}
                            onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            disabled={busy || item.quantity >= item.stock}
                            onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <strong>${item.lineTotal.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form className="promo-form" onSubmit={handlePromoSubmit}>
                <input
                  type="text"
                  className="promo-input"
                  placeholder="Promo code (PKART10)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  aria-label="Promo code"
                />
                <button type="submit" className="btn-secondary" disabled={busy}>
                  <Tag size={15} />
                  Apply
                </button>
              </form>
              {cart.promoLabel && (
                <p style={{ fontSize: '0.8rem', color: 'var(--success)', marginTop: '6px' }}>
                  Applied <strong>{cart.promoCode}</strong> ({cart.promoLabel})
                </p>
              )}
            </>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-rows">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${cart.subtotal.toFixed(2)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount ({cart.promoCode})</span>
                  <span>-${cart.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span>{cart.shipping === 0 ? 'FREE' : `$${cart.shipping.toFixed(2)}`}</span>
              </div>
              <div className="summary-row">
                <span>Estimated Tax (8%)</span>
                <span>${cart.tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn-primary btn-full"
              disabled={busy}
              onClick={onProceedToCheckout}
            >
              Proceed to Checkout • ${cart.total.toFixed(2)}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
