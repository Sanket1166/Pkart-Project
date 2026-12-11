import React, { useState } from 'react';
import { CreditCard, Lock, X } from 'lucide-react';

const PAYMENT_METHODS = ['Card', 'UPI', 'Cash on Delivery'];

export function CheckoutModal({ open, cart, busy, onClose, onPlaceOrder }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [error, setError] = useState('');

  if (!open) return null;

  const updateField = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.postalCode.trim()
    ) {
      setError('Please fill in all shipping fields.');
      return;
    }

    try {
      await onPlaceOrder({
        customer: form,
        paymentMethod,
        promoCode: cart.promoCode || '',
      });
    } catch (err) {
      setError(err.message || 'Unable to place order. Please try again.');
    }
  };

  return (
    <div className="backdrop backdrop-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <CreditCard size={20} />
            Checkout
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close checkout">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          <div className="modal-body">
            {error && <div className="error-banner">{error}</div>}

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Alex Patel"
                  value={form.fullName}
                  onChange={updateField('fullName')}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={updateField('email')}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="+1 555 234 5678"
                  value={form.phone}
                  onChange={updateField('phone')}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="postalCode">Postal / ZIP Code</label>
                <input
                  id="postalCode"
                  type="text"
                  placeholder="560001"
                  value={form.postalCode}
                  onChange={updateField('postalCode')}
                  required
                />
              </div>
            </div>

            <div className="form-grid" style={{ marginTop: '12px' }}>
              <div className="field">
                <label htmlFor="address">Street Address</label>
                <input
                  id="address"
                  type="text"
                  placeholder="42 Market Street, Apt 4B"
                  value={form.address}
                  onChange={updateField('address')}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  placeholder="Bengaluru"
                  value={form.city}
                  onChange={updateField('city')}
                  required
                />
              </div>

              <div className="field">
                <label>Payment Method</label>
                <div className="payment-options">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`payment-option ${paymentMethod === method ? 'selected' : ''}`}
                      onClick={() => setPaymentMethod(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                borderRadius: '12px',
                background: 'var(--surface-alt)',
              }}
            >
              <div className="summary-rows" style={{ marginBottom: 0 }}>
                <div className="summary-row">
                  <span>Items ({cart.itemCount})</span>
                  <span>${cart.subtotal.toFixed(2)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="summary-row discount">
                    <span>Promo ({cart.promoCode})</span>
                    <span>-${cart.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Shipping & Tax</span>
                  <span>${(cart.shipping + cart.tax).toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                  <span>Amount Due</span>
                  <span>${cart.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="submit" className="btn-primary btn-full" disabled={busy}>
              <Lock size={16} />
              {busy ? 'Placing Order...' : `Place Order • $${cart.total.toFixed(2)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
