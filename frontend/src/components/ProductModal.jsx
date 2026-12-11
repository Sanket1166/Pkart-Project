import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';

export function ProductModal({ product, cartQuantity, busy, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const remaining = Math.max(0, product.stock - cartQuantity);
  const maxAddable = Math.max(1, remaining);

  return (
    <div className="backdrop backdrop-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{product.category}</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="product-detail-layout">
            <img className="product-detail-img" src={product.image} alt={product.name} />

            <div>
              <div className="product-meta-row">
                {product.badge && <span className="spec-chip">{product.badge}</span>}
                <span className="product-rating">
                  <Star size={15} fill="#f59e0b" color="#f59e0b" />
                  {product.rating.toFixed(1)} ({product.reviewsCount} reviews)
                </span>
              </div>

              <h3 style={{ margin: '8px 0', fontSize: '1.3rem' }}>{product.name}</h3>
              <div className="price-group" style={{ marginBottom: '12px' }}>
                <span className="price-current" style={{ fontSize: '1.45rem' }}>
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice > product.price && (
                  <span className="price-original">${product.originalPrice.toFixed(2)}</span>
                )}
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.55 }}>
                {product.description}
              </p>

              {Array.isArray(product.specs) && product.specs.length > 0 && (
                <div className="specs-list">
                  {product.specs.map((spec) => (
                    <span key={spec} className="spec-chip">
                      {spec}
                    </span>
                  ))}
                </div>
              )}

              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                {product.stock > 0
                  ? `${product.stock} available (${cartQuantity} already in your cart)`
                  : 'Currently out of stock'}
              </p>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div className="qty-stepper">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || remaining === 0}
                  >
                    <Minus size={15} />
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQuantity((q) => Math.min(maxAddable, q + 1))}
                    disabled={quantity >= maxAddable || remaining === 0}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={busy || remaining === 0}
                  onClick={async () => {
                    const ok = await onAddToCart(product.id, quantity);
                    if (ok) onClose();
                  }}
                >
                  <ShoppingBag size={16} />
                  {remaining === 0 ? 'Max Stock in Cart' : `Add ${quantity} to Cart`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
