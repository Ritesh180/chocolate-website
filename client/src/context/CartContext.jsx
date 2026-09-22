import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [toastMessage, setToastMessage] = useState('');
  const { user } = useContext(AuthContext);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get('/cart');
      const data = res.data || { items: [] };
      if (data.items) {
        data.items = data.items.filter(item => item && item.productId);
      }
      setCart(data);
    } catch (error) {
      console.error('Error fetching cart', error);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchCart();
    }
  }, [user, fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      showToast('Please login to add treats to your cart!');
      return false;
    }
    try {
      const res = await api.post('/cart', { productId, quantity });
      const data = res.data || { items: [] };
      if (data.items) {
        data.items = data.items.filter(item => item && item.productId);
      }
      setCart(data);
      showToast('Added to cart!');
      return true;
    } catch (error) {
      console.error('Error adding to cart', error);
      showToast('Could not add to cart. Please try again.');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      if (quantity <= 0) return removeFromCart(itemId);
      const res = await api.put(`/cart/${itemId}`, { quantity });
      const data = res.data || { items: [] };
      if (data.items) {
        data.items = data.items.filter(item => item && item.productId);
      }
      setCart(data);
    } catch (error) {
      console.error('Error updating quantity', error);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await api.delete(`/cart/${itemId}`);
      const data = res.data || { items: [] };
      if (data.items) {
        data.items = data.items.filter(item => item && item.productId);
      }
      setCart(data);
      showToast('Item removed from cart');
    } catch (error) {
      console.error('Error removing item', error);
    }
  };

  const clearCartState = () => {
    setCart({ items: [] });
  };

  const getCartTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => {
      const price = item.productId?.price || 0;
      return total + (price * (item.quantity || 1));
    }, 0);
  };

  const getCartCount = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((count, item) => count + (item.quantity || 0), 0);
  };

  return (
    <CartContext.Provider value={{
      cart,
      fetchCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      getCartTotal,
      getCartCount,
      clearCartState,
      toastMessage,
      showToast
    }}>
      {children}
      {toastMessage && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
    </CartContext.Provider>
  );
};
