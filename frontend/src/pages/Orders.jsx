import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { api } from '../services/api';

const emptyLine = { product_id: '', quantity: '' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [lines, setLines] = useState([{ ...emptyLine }]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    Promise.all([api.getOrders(), api.getCustomers(), api.getProducts()])
      .then(([o, c, p]) => {
        setOrders(o);
        setCustomers(c);
        setProducts(p);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const validate = () => {
    const next = {};
    if (!customerId) next.customer = 'Select a customer';
    const validLines = lines.filter((l) => l.product_id && l.quantity);
    if (validLines.length === 0) next.lines = 'Add at least one product line';
    lines.forEach((line, i) => {
      if (line.product_id && (!line.quantity || Number(line.quantity) < 1)) {
        next[`qty_${i}`] = 'Quantity must be at least 1';
      }
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const items = lines
      .filter((l) => l.product_id && l.quantity)
      .map((l) => ({
        product_id: Number(l.product_id),
        quantity: Number(l.quantity),
      }));
    try {
      await api.createOrder({
        customer_id: Number(customerId),
        items,
      });
      setSuccess('Order created successfully');
      setCustomerId('');
      setLines([{ ...emptyLine }]);
      setErrors({});
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const addLine = () => setLines([...lines, { ...emptyLine }]);

  const updateLine = (index, field, value) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };
    setLines(updated);
  };

  const removeLine = (index) => {
    if (lines.length === 1) return;
    setLines(lines.filter((_, i) => i !== index));
  };

  const viewDetails = async (id) => {
    try {
      const order = await api.getOrder(id);
      setSelectedOrder(order);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel/delete this order? Stock will be restored.')) return;
    try {
      await api.deleteOrder(id);
      setSuccess('Order cancelled');
      setSelectedOrder(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <h2>Orders</h2>
        <p>Create and manage customer orders</p>
      </div>
      <Alert type="success" message={success} onClose={() => setSuccess('')} />
      <Alert type="error" message={error} onClose={() => setError('')} />
      <div className="card">
        <h3>Create Order</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ maxWidth: 320, marginBottom: '1rem' }}>
            <label htmlFor="customer">Customer</label>
            <select
              id="customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} ({c.email})
                </option>
              ))}
            </select>
            {errors.customer && <span className="form-error">{errors.customer}</span>}
          </div>
          <h4 style={{ marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
            Order Items
          </h4>
          {errors.lines && <p className="form-error">{errors.lines}</p>}
          {lines.map((line, index) => (
            <div key={index} className="order-line">
              <div className="form-group">
                <label>Product</label>
                <select
                  value={line.product_id}
                  onChange={(e) => updateLine(index, 'product_id', e.target.value)}
                >
                  <option value="">Select product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (stock: {p.quantity_in_stock}) — ${p.price.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={line.quantity}
                  onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                />
                {errors[`qty_${index}`] && (
                  <span className="form-error">{errors[`qty_${index}`]}</span>
                )}
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeLine(index)}
                disabled={lines.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
          <div className="actions" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={addLine}>
              Add Line
            </button>
            <button type="submit" className="btn btn-primary">
              Place Order
            </button>
          </div>
        </form>
      </div>
      <div className="card">
        <h3>Order List</h3>
        {orders.length === 0 ? (
          <p className="empty-state">No orders yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Items</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.customer_name || `Customer #${o.customer_id}`}</td>
                    <td>${o.total_amount.toFixed(2)}</td>
                    <td>{o.items.length}</td>
                    <td className="actions">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => viewDetails(o.id)}>
                        Details
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleCancel(o.id)}>
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {selectedOrder && (
        <div className="card">
          <h3>Order #{selectedOrder.id} Details</h3>
          <p style={{ marginBottom: '1rem', color: 'var(--muted)' }}>
            Customer: {selectedOrder.customer_name} | Total: $
            {selectedOrder.total_amount.toFixed(2)}
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name || `Product #${item.product_id}`}</td>
                    <td>{item.quantity}</td>
                    <td>${item.unit_price.toFixed(2)}</td>
                    <td>${item.line_total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginTop: '1rem' }}
            onClick={() => setSelectedOrder(null)}
          >
            Close
          </button>
        </div>
      )}
    </>
  );
}
