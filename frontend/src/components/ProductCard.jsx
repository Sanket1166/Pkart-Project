import React from 'react';
import { Minus, Plus, ShoppingBag, Star } from 'lucide-react';

export function ProductCard({
  product,
  cartQuantity,
  busy,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
}) {
  const discountPct =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className="product-card">
      <div
        className="product-media"
        onClick={() => onQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onQuickView(product);
          }
        }}
        aria-label={`View details for ${product.name}`}
      >
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {discountPct > 0 && <span className="discount-chip">-{discountPct}%</span>}
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" title={`${product.reviewsCount} reviews`}>
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="product-title" onClick={() => onQuickView(product)}>
          {product.name}
        </h3>
        <p className="product-desc">{product.shortDescription}</p>

        <div className="product-price-row">
          <div className="price-group">
            <span className="price-current">${product.price.toFixed(2)}</span>
            {product.originalPrice > product.price && (
              <span className="price-original">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>
          <span className={`stock-tag ${outOfStock ? 'out' : lowStock ? 'low' : ''}`}>
            {outOfStock
              ? 'Out of stock'
              : lowStock
              ? `Only ${product.stock} left`
              : `${product.stock} in stock`}
          </span>
        </div>

        <div className="card-actions">
          {cartQuantity > 0 ? (
            <div className="qty-stepper qty-stepper-full">
              <button
                type="button"
                className="qty-btn"
                disabled={busy}
                onClick={() => onUpdateQuantity(product.id, cartQuantity - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
              >
                <Minus size={15} />
              </button>
              <span className="qty-value">{cartQuantity} in cart</span>
              <button
                type="button"
                className="qty-btn"
                disabled={busy || cartQuantity >= product.stock}
                onClick={() => onUpdateQuantity(product.id, cartQuantity + 1)}
                aria-label={`Increase quantity of ${product.name}`}
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-primary btn-full"
              disabled={busy || outOfStock}
              onClick={() => onAddToCart(product.id, 1)}
            >
              <ShoppingBag size={16} />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
