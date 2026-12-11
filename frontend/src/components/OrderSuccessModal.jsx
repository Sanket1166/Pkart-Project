import React from 'react';
import { CheckCircle2, PackageCheck, X } from 'lucide-react';

export function OrderSuccessModal({ order, onClose, onViewOrders }) {
  if (!order) return null;

  return (
    <div className="backdrop backdrop-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <PackageCheck size={20} />
            Order Confirmed
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="success-hero">
            <div className="success-icon">
              <CheckCircle2 size={32} />
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.3rem' }}>
              Thank you, {order.customer.fullName}!
            </h3>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Order <strong>{order.orderNumber}</strong> is confirmed. Estimated delivery:{' '}
              <strong>{order.estimatedDelivery}</strong>
            </p>
          </div>

          <div className="order-card">
            <div className="order-card-head">
              <strong>Items Ordered ({order.items.length})</strong>
              <span className="status-pill">{order.status}</span>
            </div>

            {order.items.map((item) => (
              <div
                key={item.productId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.88rem',
                  padding: '6px 0',
                  borderBottom: '1px solid var(--surface-alt)',
                }}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>
                <strong>${item.lineTotal.toFixed(2)}</strong>
              </div>
            ))}

            <div className="summary-rows" style={{ marginTop: '12px', marginBottom: 0 }}>
              <div className="summary-row">
                <span>Payment Method</span>
                <span>{order.paymentMethod}</span>
              </div>
              <div className="summary-row">
                <span>Shipping To</span>
                <span>
                  {order.customer.address}, {order.customer.city} {order.customer.postalCode}
                </span>
              </div>
              <div className="summary-row total">
                <span>Total Paid</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ display: 'flex', gap: '10px' }}>
          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={onViewOrders}>
            View All Orders
          </button>
          <button type="button" className="btn-primary" style={{ flex: 1 }} onClick={onClose}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
