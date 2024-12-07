import { createContext, useContext, useState, useEffect } from 'react';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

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