import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { FaTrash, FaShoppingCart } from 'react-icons/fa';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1548907040-4baa42d10919?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';

const ProductCard = ({ product, isAdmin = false, onDelete }) => {
  const { addToCart } = useContext(CartContext);
  const prodId = product._id || product.id;

  const handleImageError = (e) => {
    e.target.onerror = null;
    e.target.src = FALLBACK_IMAGE;
  };

  return (
    <div className="product-card" style={{
      border: '1px solid #e8ded4',
      borderRadius: '10px',
      overflow: 'hidden',
      backgroundColor: 'var(--color-white)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease'
    }}>
      {/* Category Badge */}
      <span style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        backgroundColor: 'rgba(59, 26, 8, 0.85)',
        color: 'var(--color-cream)',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '0.75rem',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        fontWeight: 600,
        zIndex: 2
      }}>
        {product.category || 'Treat'}
      </span>

      {/* Admin Delete Button */}
      {isAdmin && onDelete && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(prodId, product.name);
          }}
          title="Delete Product"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
          }}
        >
          <FaTrash size={13} />
        </button>
      )}

      <Link to={`/product/${prodId}`} style={{ display: 'block', overflow: 'hidden' }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          onError={handleImageError}
          style={{
            width: '100%',
            height: '240px',
            objectFit: 'cover',
            display: 'block',
            transition: 'transform 0.4s ease'
          }}
        />
      </Link>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          <Link to={`/product/${prodId}`}>
            <h3 style={{ fontSize: '1.2rem', margin: '0 0 0.5rem 0', color: 'var(--color-dark-brown)', lineHeight: '1.3' }}>
              {product.name}
            </h3>
          </Link>
          <p style={{
            color: '#666',
            fontSize: '0.9rem',
            lineHeight: '1.5',
            marginBottom: '1rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {product.description}
          </p>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ color: 'var(--color-gold)', fontWeight: 700, fontSize: '1.3rem' }}>
              ${Number(product.price || 0).toFixed(2)}
            </span>
            {product.stock !== undefined && (
              <span style={{ fontSize: '0.8rem', color: product.stock > 0 ? '#28a745' : '#dc3545', fontWeight: 600 }}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            )}
          </div>

          <button
            className="btn"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            onClick={() => addToCart(prodId)}
            disabled={product.stock === 0}
          >
            <FaShoppingCart size={14} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
