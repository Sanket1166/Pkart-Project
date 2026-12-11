import React from 'react';
import { Package, X } from 'lucide-react';

export function OrdersModal({ open, orders, onClose }) {
  if (!open) return null;

  return (
    <div className="backdrop backdrop-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Package size={20} />
            Your Orders ({orders.length})
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {orders.length === 0 ? (
            <div className="empty-state">
              <Package size={40} strokeWidth={1.5} />
              <h3>No orders placed yet</h3>
              <p>Add items to your cart and place your first pKart order!</p>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-card-head">
                  <div>
                    <strong>{order.orderNumber}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleString()} • {order.paymentMethod}
                    </div>
                  </div>
                  <span className="status-pill">{order.status}</span>
                </div>

                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      padding: '4px 0',
                    }}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>${item.lineTotal.toFixed(2)}</span>
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '10px',
                    paddingTop: '8px',
                    borderTop: '1px solid var(--border)',
                    fontSize: '0.88rem',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    Est. delivery: {order.estimatedDelivery}
                  </span>
                  <strong>Total: ${order.total.toFixed(2)}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
