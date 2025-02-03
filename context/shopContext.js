import { createContext, useContext, useState, useEffect } from "react";

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [videos, setVideos] = useState([]);
  const [coachings, setCoachings] = useState([]); // New state for coachings
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fetch products from API Gateway
  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/products`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      const data = await response.json();
      const fetchedProducts = JSON.parse(data.body).products;

      // Map API response to the expected structure for products
      const formattedProducts = fetchedProducts.map((product) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        inventory: product.inventory,
        description: product.description,
        images: product.imageUrls, // Store all image URLs as an array
        returnPolicy: product.returnPolicy,
        shippingInfo: product.shippingInfo,
        salePrice: product.salePrice,
        saleEndDate: product.saleEndDate,
        embedVideos: product.embedVideos
      }));

      setProducts(formattedProducts);
    } catch {
      console.error("Error fetching products");
    }
  };

  // Fetch videos from API Gateway
  const fetchVideos = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/videos`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch videos");
      }

      const data = await response.json();
      const fetchedVideos = JSON.parse(data.body).videos;

      // Map API response to the expected structure for videos
      const formattedVideos = fetchedVideos.map((video) => ({
        id: video.id,
        title: video.title,
        cost: video.cost,
        description: video.description,
        duration: video.duration,
        refundPolicy: video.refundPolicy,
        thumbnailUrls: video.thumbnailUrls, // Array of thumbnail URLs
        endDate: video.endDate,
        videoOrderCount: video.videoOrderCount,
      }));

      setVideos(formattedVideos);
    } catch {
      console.error("Error fetching videos");
    }
  };

  // Fetch coachings from API Gateway
  const fetchCoachings = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/coachings`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch coachings");
      }

      const data = await response.json();
      const fetchedCoachings = JSON.parse(data.body).coachings;

      // Map API response to the expected structure for coachings
      const formattedCoachings = fetchedCoachings.map((coaching) => ({
        id: coaching.id,
        title: coaching.title,
        price: coaching.price,
        description: coaching.description,
        refundPolicy: coaching.refundPolicy,
        images: coaching.imageUrls, // Store all image URLs as an array
      }));

      setCoachings(formattedCoachings);
    } catch {
      console.error("Error fetching coachings");
    }
  };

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

  // Fetch products, videos, and coachings when the provider mounts
  useEffect(() => {
    fetchProducts();
    fetchVideos();
    fetchCoachings();
  }, []);

  return (
    <ShopContext.Provider
      value={{
        products,
        videos,
        coachings, // Provide coachings
        fetchProducts,
        fetchVideos,
        fetchCoachings,
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        toggleCart,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
