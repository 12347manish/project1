import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { api } from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="loading-block">Loading dashboard</div>;
  }

  return (
    <>
      <div className="page-header">
        <h2>Overview</h2>
        <p>Quick numbers for my shop — products, customers, orders, and stock warnings.</p>
      </div>
      <Alert type="error" message={error} onClose={() => setError('')} />
      {data && (
        <>
          <div className="stats-grid">
            <div className="stat-card products">
              <div className="label">Products</div>
              <div className="value">{data.total_products}</div>
            </div>
            <div className="stat-card customers">
              <div className="label">Customers</div>
              <div className="value">{data.total_customers}</div>
            </div>
            <div className="stat-card orders">
              <div className="label">Orders</div>
              <div className="value">{data.total_orders}</div>
            </div>
            <div className="stat-card low-stock">
              <div className="label">Low stock</div>
              <div className="value">{data.low_stock_products.length}</div>
            </div>
          </div>
          <div className="card">
            <h3>Items at or below {data.low_stock_threshold} units</h3>
            {data.low_stock_products.length === 0 ? (
              <p className="empty-state">No low-stock alerts right now.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>On hand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.low_stock_products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>
                          <code style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '0.85em' }}>
                            {p.sku}
                          </code>
                        </td>
                        <td>
                          <span className="badge badge-warning">{p.quantity_in_stock}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
