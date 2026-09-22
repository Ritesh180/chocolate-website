import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const PRESET_IMAGES = [
  {
    label: 'Dark Truffles',
    url: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Dark Chocolate Bar',
    url: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Caramel Fudge',
    url: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Vanilla Fudge',
    url: 'https://images.unsplash.com/photo-1600326145359-3a44909d1a39?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Chocolate Chip Cookies',
    url: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  },
  {
    label: 'Chocolate Gift Box',
    url: 'https://images.unsplash.com/photo-1526081347589-7fa3cb41b4b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
  }
];

const AddProduct = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'chocolate',
    imageUrl: '',
    stock: '25'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectPreset = (url) => {
    setFormData({ ...formData, imageUrl: url });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!formData.name.trim() || !formData.description.trim() || !formData.imageUrl.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    const priceNum = parseFloat(formData.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Please enter a valid price greater than $0.');
      return;
    }

    const stockNum = parseInt(formData.stock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      setError('Please enter a valid stock quantity.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: priceNum,
        category: formData.category,
        imageUrl: formData.imageUrl.trim(),
        stock: stockNum
      };

      const res = await api.post('/products', payload);
      setSuccessMsg(`"${res.data.name}" added successfully! Redirecting to shop...`);
      setTimeout(() => {
        navigate('/shop');
      }, 1500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add product. Please check that you are logged in as Admin.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 20px', maxWidth: '800px' }}>
      <div className="page-header">
        <h1>Add New Product</h1>
        <p style={{ color: '#666', marginTop: '0.5rem' }}>
          Create and publish a new handcrafted treat to the Delicious store catalog.
        </p>
      </div>

      {!user?.isAdmin && (
        <div style={{
          backgroundColor: '#fff3cd',
          color: '#856404',
          padding: '1rem',
          borderRadius: '6px',
          marginBottom: '1.5rem',
          border: '1px solid #ffeeba'
        }}>
          <strong>Note:</strong> Product creation is restricted to Admin users. If you are testing, please log in with <strong>admin@delicious.com</strong> (password: <strong>admin123</strong>).
        </div>
      )}

      {error && <div className="error-message" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {successMsg && <div className="success-message" style={{ marginBottom: '1.5rem' }}>{successMsg}</div>}

      <div style={{
        backgroundColor: 'var(--color-white)',
        padding: '2.5rem',
        borderRadius: '10px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.06)'
      }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="prod-name">Product Name *</label>
            <input
              id="prod-name"
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. Belgian Dark Raspberry Truffles"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-2" style={{ marginBottom: '15px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="prod-category">Category *</label>
              <select
                id="prod-category"
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="chocolate">Chocolate</option>
                <option value="fudge">Fudge</option>
                <option value="cookie">Cookie</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="prod-price">Price ($ USD) *</label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="0.5"
                name="price"
                className="form-control"
                placeholder="14.99"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="prod-stock">Stock Quantity *</label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              name="stock"
              className="form-control"
              placeholder="50"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="prod-image">Image URL *</label>
            <input
              id="prod-image"
              type="url"
              name="imageUrl"
              className="form-control"
              placeholder="https://images.unsplash.com/..."
              value={formData.imageUrl}
              onChange={handleChange}
              required
            />
          </div>

          {/* Preset image suggestions */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.9rem', color: '#666', display: 'block', marginBottom: '0.5rem' }}>
              Or choose from quick sample presets:
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {PRESET_IMAGES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(preset.url)}
                  className="btn-secondary"
                  style={{
                    fontSize: '0.85rem',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    cursor: 'pointer'
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live image preview */}
          {formData.imageUrl && (
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>Image Preview:</p>
              <img
                src={formData.imageUrl}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '220px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '1px solid #ddd'
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="prod-desc">Description *</label>
            <textarea
              id="prod-desc"
              name="description"
              className="form-control"
              rows="4"
              placeholder="Describe the mouthwatering flavors, ingredients, and texture..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button
              type="submit"
              className="btn"
              style={{ flex: 1, padding: '12px 20px', fontSize: '1.1rem' }}
              disabled={loading}
            >
              {loading ? 'Adding Product...' : 'Publish Product'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="btn-secondary"
              style={{ padding: '12px 20px', fontSize: '1.1rem' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
