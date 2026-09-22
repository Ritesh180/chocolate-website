import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { FaPlusCircle, FaBoxOpen } from 'react-icons/fa';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/myorders');
        setOrders(res.data || []);
      } catch (error) {
        console.error('Error fetching orders', error);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchOrders();
    }
  }, [user]);

  if (loading) {
    return <div className="container" style={{ textAlign: 'center', padding: '5rem 20px' }}>Loading your profile...</div>;
  }

  return (
    <div className="container" style={{ padding: '3.5rem 20px', maxWidth: '900px' }}>
      <div style={{ backgroundColor: 'var(--color-white)', padding: '2.5rem', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', color: 'var(--color-dark-brown)', marginBottom: '0.5rem' }}>
              Welcome back, {user?.name || 'Treat Lover'}!
            </h1>
            <p style={{ color: '#666', marginBottom: '0.25rem' }}><strong>Email:</strong> {user?.email || 'N/A'}</p>
            <p style={{ color: '#666' }}>
              <strong>Role: </strong>
              <span style={{
                backgroundColor: user?.isAdmin ? '#fdf8f0' : '#f0f4f8',
                color: user?.isAdmin ? 'var(--color-gold)' : '#333',
                padding: '2px 10px',
                borderRadius: '12px',
                fontWeight: 600,
                fontSize: '0.85rem'
              }}>
                {user?.isAdmin ? 'Store Administrator' : 'Valued Customer'}
              </span>
            </p>
          </div>

          {user?.isAdmin && (
            <Link to="/add-product" className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <FaPlusCircle /> Add New Product
            </Link>
          )}
        </div>
      </div>

      <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-dark-brown)', fontSize: '1.6rem' }}>Order History</h2>
      {orders.length === 0 ? (
        <div style={{ backgroundColor: 'var(--color-white)', padding: '3rem', borderRadius: '10px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
          <FaBoxOpen size={40} style={{ color: '#bbb', marginBottom: '1rem' }} />
          <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '1.5rem' }}>You haven't placed any orders yet.</p>
          <Link to="/shop" className="btn">Browse Shop</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map(order => (
            <div key={order._id} style={{ backgroundColor: 'var(--color-white)', padding: '1.8rem', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '1rem', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.9rem', color: '#777' }}>Order #{order._id}</p>
                  <p style={{ fontSize: '0.95rem', color: '#444' }}>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-gold)' }}>
                    ${Number(order.totalAmount || 0).toFixed(2)}
                  </p>
                  <span style={{ 
                    padding: '3px 10px', 
                    borderRadius: '20px', 
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    backgroundColor: order.status === 'Delivered' ? '#d4edda' : (order.status === 'Processing' ? '#fff3cd' : '#e8f4fd'),
                    color: order.status === 'Delivered' ? '#155724' : (order.status === 'Processing' ? '#856404' : '#0d6efd')
                  }}>
                    {order.status}
                  </span>
                </div>
              </div>
              
              <div>
                <h4 style={{ marginBottom: '0.6rem', fontSize: '1rem', color: 'var(--color-dark-brown)' }}>Items Ordered:</h4>
                <ul style={{ paddingLeft: '1.2rem', listStyleType: 'disc', color: '#555' }}>
                  {(order.items || []).map((item, index) => {
                    const prodName = item.productId?.name || item.name || 'Treat';
                    const price = Number(item.price || 0);
                    const qty = item.quantity || 1;
                    return (
                      <li key={index} style={{ marginBottom: '4px' }}>
                        <strong>{prodName}</strong> × {qty} - ${(price * qty).toFixed(2)}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {order.shippingAddress && (
                <div style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '1px dashed #eee', fontSize: '0.85rem', color: '#777' }}>
                  Shipping to: {order.shippingAddress.fullName}, {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;
