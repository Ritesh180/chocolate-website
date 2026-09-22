import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1548907040-4baa42d10919?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, getCartTotal } = useContext(CartContext);

  const validItems = (cart?.items || []).filter(item => item && item.productId);

  if (validItems.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 20px' }}>
        <div style={{ backgroundColor: 'var(--color-white)', padding: '3rem', borderRadius: '10px', maxWidth: '500px', margin: '0 auto', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
          <h2 style={{ marginBottom: '1rem', color: 'var(--color-dark-brown)' }}>Your Cart is Empty</h2>
          <p style={{ margin: '1rem 0 2rem 0', color: '#666' }}>Looks like you haven't added any sweet treats yet.</p>
          <Link to="/shop" className="btn" style={{ padding: '12px 24px' }}>Explore Handcrafted Treats</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '3rem 20px' }}>
      <h1 style={{ marginBottom: '2.5rem', textAlign: 'center', color: 'var(--color-dark-brown)' }}>Your Shopping Cart</h1>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {validItems.map(item => {
          const prod = item.productId || {};
          const price = Number(prod.price || 0);
          const itemTotal = price * (item.quantity || 1);

          return (
            <div key={item._id} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '1.2rem',
              backgroundColor: 'var(--color-white)',
              borderRadius: '10px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              flexWrap: 'wrap',
              gap: '1.2rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flex: '1 1 240px' }}>
                <img
                  src={prod.imageUrl || FALLBACK_IMAGE}
                  alt={prod.name || 'Treat'}
                  onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
                  style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                />
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--color-dark-brown)', marginBottom: '4px' }}>
                    {prod.name || 'Delicious Treat'}
                  </h3>
                  <p style={{ color: 'var(--color-gold)', fontWeight: 'bold' }}>${price.toFixed(2)}</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <button
                  className="btn-secondary"
                  onClick={() => updateQuantity(item._id, (item.quantity || 1) - 1)}
                  style={{ padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                  aria-label="Decrease quantity"
                >
                  <FaMinus size={11} />
                </button>
                <span style={{ fontSize: '1.15rem', fontWeight: 'bold', minWidth: '24px', textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button
                  className="btn-secondary"
                  onClick={() => updateQuantity(item._id, (item.quantity || 1) + 1)}
                  style={{ padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                  aria-label="Increase quantity"
                >
                  <FaPlus size={11} />
                </button>
              </div>
              
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', width: '100px', textAlign: 'right', color: 'var(--color-dark-brown)' }}>
                ${itemTotal.toFixed(2)}
              </div>
              
              <button
                className="btn"
                onClick={() => removeFromCart(item._id)}
                style={{ backgroundColor: '#dc3545', padding: '8px 12px', borderRadius: '6px' }}
                title="Remove item"
              >
                <FaTrash size={13} />
              </button>
            </div>
          );
        })}
      </div>
      
      <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ width: '100%', maxWidth: '420px', backgroundColor: 'var(--color-white)', padding: '2rem', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)' }}>
          <h2 style={{ marginBottom: '1.2rem', borderBottom: '1px solid #eee', paddingBottom: '0.8rem', fontSize: '1.4rem' }}>
            Cart Summary
          </h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 'bold', marginBottom: '2rem' }}>
            <span>Total:</span>
            <span style={{ color: 'var(--color-gold)' }}>${getCartTotal().toFixed(2)}</span>
          </div>
          <Link to="/checkout" className="btn" style={{ width: '100%', fontSize: '1.15rem', padding: '14px', textAlign: 'center', display: 'block' }}>
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;
