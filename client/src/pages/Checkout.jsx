import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
  const { cart, getCartTotal, clearCartState } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: '',
    email: user?.email || '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');

  const validItems = (cart?.items || []).filter(item => item && item.productId);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/orders', {
        shippingAddress: formData,
        paymentMethod: 'Cash on Delivery'
      });
      setOrderId(res.data._id);
      setSuccess(true);
      clearCartState();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order. Please check your shipping address.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 20px' }}>
        <div style={{ backgroundColor: 'var(--color-white)', padding: '3.5rem', borderRadius: '12px', maxWidth: '560px', margin: '0 auto', boxShadow: '0 4px 15px rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '3rem', color: '#28a745', marginBottom: '1rem' }}>✓</div>
          <h1 style={{ color: 'var(--color-dark-brown)', marginBottom: '1rem', fontSize: '2rem' }}>Order Placed Successfully!</h1>
          <p style={{ fontSize: '1.15rem', color: '#555', marginBottom: '1.5rem' }}>
            Thank you for indulging with us. Your homemade treats are being prepared with love!
          </p>
          <div style={{ backgroundColor: 'var(--color-gray)', padding: '1rem', borderRadius: '6px', marginBottom: '2rem' }}>
            <span style={{ color: '#666' }}>Order Reference ID: </span>
            <strong style={{ color: 'var(--color-dark-brown)' }}>{orderId}</strong>
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button onClick={() => navigate('/profile')} className="btn">View My Orders</button>
            <button onClick={() => navigate('/shop')} className="btn-secondary">Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  }

  if (validItems.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 20px' }}>
        <div style={{ backgroundColor: 'var(--color-white)', padding: '3rem', borderRadius: '10px', maxWidth: '480px', margin: '0 auto' }}>
          <h2>Your Cart is Empty</h2>
          <p style={{ margin: '1rem 0 2rem 0', color: '#666' }}>Add items to your cart before proceeding to checkout.</p>
          <button onClick={() => navigate('/shop')} className="btn">Back to Shop</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '3rem 20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '2.5rem', color: 'var(--color-dark-brown)' }}>Checkout & Delivery</h1>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2.5rem' }}>
        <div style={{ flex: '1 1 500px' }}>
          <div style={{ backgroundColor: 'var(--color-white)', padding: '2.5rem', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.4rem' }}>Shipping Address</h2>
            {error && <div className="error-message" style={{ marginBottom: '1.5rem' }}>{error}</div>}
            
            <form onSubmit={handleSubmit}>
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name *</label>
                  <input id="fullName" type="text" name="fullName" className="form-control" value={formData.fullName} required onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input id="phone" type="tel" name="phone" className="form-control" placeholder="+1 555-0199" required onChange={handleChange} />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input id="email" type="email" name="email" className="form-control" value={formData.email} required onChange={handleChange} />
              </div>
              
              <div className="form-group">
                <label htmlFor="street">Street Address *</label>
                <input id="street" type="text" name="street" className="form-control" placeholder="123 Sweet Tooth Lane, Apt 4" required onChange={handleChange} />
              </div>
              
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="city">City *</label>
                  <input id="city" type="text" name="city" className="form-control" required onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="state">State / Province *</label>
                  <input id="state" type="text" name="state" className="form-control" required onChange={handleChange} />
                </div>
              </div>
              
              <div className="grid grid-2">
                <div className="form-group">
                  <label htmlFor="pincode">Postal / ZIP Code *</label>
                  <input id="pincode" type="text" name="pincode" className="form-control" required onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="country">Country *</label>
                  <input id="country" type="text" name="country" className="form-control" value={formData.country} required onChange={handleChange} />
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#fcf8f2', borderRadius: '6px', border: '1px solid #ebd8be' }}>
                <p><strong>Payment Method:</strong> Cash on Delivery (Pay upon arrival)</p>
              </div>
              
              <div style={{ marginTop: '2rem' }}>
                <button type="submit" className="btn" style={{ width: '100%', fontSize: '1.2rem', padding: '14px' }} disabled={loading}>
                  {loading ? 'Processing Order...' : 'Confirm Order (Cash on Delivery)'}
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div style={{ flex: '1 1 340px' }}>
          <div style={{ backgroundColor: 'var(--color-white)', padding: '2rem', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.8rem', fontSize: '1.4rem' }}>
              Order Items ({validItems.length})
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              {validItems.map(item => {
                const prod = item.productId || {};
                const price = Number(prod.price || 0);
                const subtotal = price * (item.quantity || 1);
                return (
                  <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                    <span style={{ color: '#444' }}>{prod.name || 'Treat'} × {item.quantity}</span>
                    <span style={{ fontWeight: 600 }}>${subtotal.toFixed(2)}</span>
                  </div>
                );
              })}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 'bold', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
              <span>Total:</span>
              <span style={{ color: 'var(--color-gold)' }}>${getCartTotal().toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
