import { useEffect, useState, useMemo, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { AuthContext } from '../context/AuthContext';
import { FaPlusCircle } from 'react-icons/fa';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useContext(AuthContext);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      console.error('Error fetching products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id && p.id !== id));
    } catch (err) {
      console.error('Error deleting product', err);
      alert('Failed to delete product. Please verify you are logged in as Admin.');
    }
  };

  // Derive filtered products directly during render (avoids cascading renders and ESLint errors)
  const filteredProducts = useMemo(() => {
    let result = products;
    if (category !== 'all') {
      result = result.filter(p => p.category?.toLowerCase() === category.toLowerCase());
    }
    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase().trim();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(lower) ||
        p.description?.toLowerCase().includes(lower)
      );
    }
    return result;
  }, [category, searchTerm, products]);

  return (
    <div className="container" style={{ padding: '2.5rem 20px' }}>
      <div className="page-header" style={{ position: 'relative', marginBottom: '2.5rem' }}>
        <h1>Our Handcrafted Treats</h1>
        <p style={{ color: '#666', marginTop: '0.5rem' }}>
          Pure ingredients, artisanal craftsmanship, and genuine chocolate love.
        </p>

        {user?.isAdmin && (
          <div style={{ marginTop: '1.2rem' }}>
            <Link to="/add-product" className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <FaPlusCircle /> Add New Product
            </Link>
          </div>
        )}
      </div>

      {/* Filters and Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${category === 'all' ? '' : 'btn-secondary'}`}
            onClick={() => setCategory('all')}
          >
            All ({products.length})
          </button>
          <button
            className={`btn ${category === 'chocolate' ? '' : 'btn-secondary'}`}
            onClick={() => setCategory('chocolate')}
          >
            Chocolates
          </button>
          <button
            className={`btn ${category === 'fudge' ? '' : 'btn-secondary'}`}
            onClick={() => setCategory('fudge')}
          >
            Fudge
          </button>
          <button
            className={`btn ${category === 'cookie' ? '' : 'btn-secondary'}`}
            onClick={() => setCategory('cookie')}
          >
            Cookies
          </button>
        </div>

        <div>
          <input 
            type="text" 
            placeholder="Search treats by name or flavor..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-control"
            style={{ minWidth: '280px', maxWidth: '380px' }}
          />
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', fontSize: '1.2rem', color: 'var(--color-dark-brown)' }}>
          Loading handcrafted delights...
        </div>
      ) : (
        <>
          <div className="grid grid-3">
            {filteredProducts.map(product => (
              <ProductCard
                key={product._id || product.id}
                product={product}
                isAdmin={user?.isAdmin}
                onDelete={handleDeleteProduct}
              />
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div style={{ textAlign: 'center', padding: '4rem 20px', backgroundColor: 'var(--color-white)', borderRadius: '8px', marginTop: '2rem' }}>
              <h3>No products found</h3>
              <p style={{ color: '#777', margin: '1rem 0' }}>Try searching for something else or clear your category filter.</p>
              <button className="btn-secondary" onClick={() => { setCategory('all'); setSearchTerm(''); }}>
                Reset Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Shop;
