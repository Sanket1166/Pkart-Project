import React from 'react';
import { Package, Search, ShoppingCart, X } from 'lucide-react';

export function Navbar({
  searchQuery,
  onSearchChange,
  cartCount,
  ordersCount,
  onOpenCart,
  onOpenOrders,
  onResetFilters,
}) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button type="button" className="brand" onClick={onResetFilters} aria-label="pKart Home">
          <span className="brand-mark">pK</span>
          <span className="brand-text">
            <span className="brand-name">pKart</span>
            <span className="brand-tag">Smart Everyday Store</span>
          </span>
        </button>

        <div className="search-box">
          <Search size={17} className="search-icon" />
          <input
            type="search"
            className="search-input"
            placeholder="Search headphones, sneakers, lamps..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="nav-actions">
          <button type="button" className="icon-btn" onClick={onOpenOrders}>
            <Package size={17} />
            <span>Orders</span>
            {ordersCount > 0 && <span className="badge-count badge-subtle">{ordersCount}</span>}
          </button>

          <button type="button" className="icon-btn cart-btn" onClick={onOpenCart}>
            <ShoppingCart size={17} />
            <span>Cart</span>
            <span className="badge-count">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
