import React from 'react';
import { Copy, Sparkles } from 'lucide-react';

export function HeroBanner({ onCopyPromo, onExploreDeals }) {
  return (
    <section className="hero" aria-label="Featured promotions">
      <div>
        <span className="hero-eyebrow">
          <Sparkles size={14} />
          Season Drop • Free Shipping over $99
        </span>
        <h1>Everyday tech, style & home essentials — delivered fast.</h1>
        <p>
          Explore curated products on pKart with instant cart updates, promo savings, and
          streamlined one-step checkout.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn-primary" onClick={onExploreDeals}>
            Shop Electronics
          </button>
          <button
            type="button"
            className="btn-hero-promo"
            onClick={() => onCopyPromo('PKART10')}
          >
            <Copy size={15} />
            Use Code: PKART10 (10% Off)
          </button>
        </div>
      </div>

      <div className="hero-perks">
        <div className="perk-card">
          <div className="perk-title">Live Stock Sync</div>
          <div className="perk-sub">Real-time Express inventory & order tracking</div>
        </div>
        <div className="perk-card">
          <div className="perk-title">Promo Codes</div>
          <div className="perk-sub">Try PKART10, SAVE20, or FREESHIP in cart</div>
        </div>
        <div className="perk-card">
          <div className="perk-title">Flexible Pay</div>
          <div className="perk-sub">Card, UPI, or Cash on Delivery at checkout</div>
        </div>
        <div className="perk-card">
          <div className="perk-title">30-Day Returns</div>
          <div className="perk-sub">Hassle-free replacement on every order</div>
        </div>
      </div>
    </section>
  );
}
