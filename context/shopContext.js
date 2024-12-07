import { createContext, useContext, useState, useEffect } from 'react';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fetch products from API Gateway
  const fetchProducts = () => {
    const productsList = [
      { id: 1, name: 'Saligram stone', price: 80.00, image: '/dummyproduct.png', description: 'Im a product description. Im a great place to add more details about your products such as sizing etc.' },
      { id: 2, name: 'Rudraksha', price: 110.00, image: '/dummyproduct.png', description: 'Im a product description. Im a great place to add more details about your products such as sizing etc.' },
      { id: 3, name: 'Mercury ball', price: 80.00, image: '/dummyproduct.png', description: 'Im a product description. Im a great place to add more details about your products such as sizing etc.' },
      { id: 4, name: 'Spatik ball', price: 90.00, image: '/dummyproduct.png', description: 'Im a product description. Im a great place to add more details about your products such as sizing etc.' },
      { id: 5, name: 'Sri Yantra', price: 80.00, image: '/dummyproduct.png', description: 'Im a product description. Im a great place to add more details about your products such as sizing etc.' },
    ];
    setProducts(productsList);
  }

  // Add item to cart
  const addToCart = (product, quantity = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);

      if (existingItem) {
        // Update quantity if item exists
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        return [...prevCart, { ...product, quantity }];
      }
    });
    setIsCartOpen(true);
  };

  // Update item quantity in cart
  const updateQuantity = (productId, quantity) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  // Clear the cart
  const clearCart = () => {
    setCart([]);
  };

  // Toggle cart visibility
  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <ShopContext.Provider value={{ 
      products, 
      fetchProducts,
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      toggleCart
    }}>
      {children}
    </ShopContext.Provider>
  );
}

export const useShop = () => useContext(ShopContext);