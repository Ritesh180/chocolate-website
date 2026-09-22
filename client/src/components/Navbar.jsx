import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { FaShoppingCart, FaUser, FaPlusCircle, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="nav-brand" onClick={closeMenu}>
          Delicious
        </Link>

        {/* Mobile Hamburger Toggle Button */}
        <button
          className="mobile-toggle-btn"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
        </button>

        {/* Navigation Links (Desktop & Mobile Drawer) */}
        <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/shop" onClick={closeMenu}>Shop</Link>

          {user?.isAdmin && (
            <Link to="/add-product" onClick={closeMenu} style={{ color: 'var(--color-gold)', fontWeight: 600 }}>
              <FaPlusCircle style={{ marginRight: '4px' }} /> Add Product
            </Link>
          )}

          {user ? (
            <>
              <Link to="/profile" onClick={closeMenu}>
                <FaUser style={{ marginRight: '4px' }} />
                {user.name ? user.name.split(' ')[0] : 'Profile'}
              </Link>
              <Link to="/cart" onClick={closeMenu} className="cart-link">
                <FaShoppingCart style={{ marginRight: '4px' }} /> Cart
                <span className="cart-badge">{getCartCount()}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary nav-logout-btn"
                style={{ color: 'var(--color-cream)', borderColor: 'var(--color-cream)', padding: '6px 14px' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Login</Link>
              <Link to="/register" onClick={closeMenu} className="btn" style={{ padding: '6px 16px' }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
