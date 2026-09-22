import { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { FaShoppingCart, FaArrowLeft } from 'react-icons/fa';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1548907040-4baa42d10919?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
        
        // Fetch related products
        const resAll = await api.get('/products');
        const list = resAll.data || [];
        setRelatedProducts(
          list
            .filter(p => p.category === res.data?.category && (p._id !== res.data?._id && p.id !== res.data?.id))
            .slice(0, 3)
        );
      } catch (error) {
        console.error('Error fetching product', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 20px', fontSize: '1.2rem' }}>
        Loading sweet details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '5rem 20px' }}>
        <h2>Product Not Found</h2>
        <p style={{ margin: '1.5rem 0', color: '#666' }}>The sweet treat you are looking for is unavailable or has been removed.</p>
        <Link to="/shop" className="btn">Browse Shop</Link>
      </div>
    );
  }

  const prodId = product._id || product.id;

  return (
    <div className="container" style={{ padding: '3rem 20px' }}>
      <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-dark-brown)', marginBottom: '2rem', fontWeight: 500 }}>
        <FaArrowLeft /> Back to Shop
      </Link>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3.5rem', backgroundColor: 'var(--color-white)', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <div style={{ flex: '1 1 380px' }}>
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
            style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          />
        </div>
        <div style={{ flex: '1 1 380px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span style={{
            alignSelf: 'flex-start',
            backgroundColor: 'var(--color-cream)',
            color: 'var(--color-gold)',
            border: '1px solid var(--color-gold)',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            marginBottom: '1rem'
          }}>
            {product.category}
          </span>

          <h1 style={{ fontSize: '2.4rem', color: 'var(--color-dark-brown)', marginBottom: '1rem', lineHeight: '1.2' }}>
            {product.name}
          </h1>

          <p style={{ fontSize: '1.1rem', color: '#555', lineHeight: '1.7', marginBottom: '1.5rem' }}>
            {product.description}
          </p>

          <p style={{ fontSize: '2.2rem', color: 'var(--color-gold)', fontWeight: 'bold', marginBottom: '1.5rem' }}>
            ${Number(product.price || 0).toFixed(2)}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <label htmlFor="qty-input" style={{ fontWeight: 'bold' }}>Quantity:</label>
            <input 
              id="qty-input"
              type="number" 
              min="1" 
              max={product.stock || 99}
              value={quantity} 
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} 
              style={{ width: '70px', padding: '8px', fontSize: '1.1rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            {product.stock !== undefined && (
              <span style={{ fontSize: '0.9rem', color: '#666' }}>({product.stock} available in stock)</span>
            )}
          </div>
          
          <button
            className="btn"
            onClick={() => addToCart(prodId, quantity)}
            style={{ fontSize: '1.2rem', padding: '14px 28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
          >
            <FaShoppingCart /> Add to Cart
          </button>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div style={{ marginTop: '5rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2.2rem', color: 'var(--color-dark-brown)' }}>
            You Might Also Like
          </h2>
          <div className="grid grid-3">
            {relatedProducts.map(p => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
