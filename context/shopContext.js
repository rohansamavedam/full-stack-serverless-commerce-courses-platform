import { createContext, useContext, useState, useEffect } from 'react';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  // Fetch products from API Gateway
  const fetchProducts = () => {
    const productsList = [
      { id: 1, name: 'Saligram stone', price: 80.00, image: '/dummyproduct.png', description: 'A beautiful spiritual bracelet.' },
      { id: 2, name: 'Rudraksha', price: 110.00, image: '/dummyproduct.png', description: 'A unique spiritual pendant.' },
      { id: 3, name: 'Mercury ball', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
      { id: 4, name: 'Spatik ball', price: 90.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
      { id: 5, name: 'Sri Yantra', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
    ];
    setProducts(productsList);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <ShopContext.Provider value={{ products, fetchProducts }}>
      {children}
    </ShopContext.Provider>
  );
}

export const useShop = () => useContext(ShopContext);