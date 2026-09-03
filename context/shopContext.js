import { createContext, useContext, useState, useEffect } from "react";
import { SITE_FEATURES } from "@/config/siteFeatures";

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [coachings, setCoachings] = useState([]);
  const [courses, setCourses] = useState([]);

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

  const fetchCourses = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH}/courses`,
        {
          method: "GET",
          headers: {
            "x-api-key": process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch courses");
      }

      const data = await response.json();
      const fetchedCourses = JSON.parse(data.body).courses;

      // Map API response to the expected structure for coachings
      const formattedCourses = fetchedCourses.map((course) => ({
        id: course.id,
        coverImage: course.coverImage,
        introVideoUrl: course.introVideoUrl,
        productImage: course.productImage,
        title: course.title,
        price: course.price,
        description: course.description,
        titleDescription: course.titleDescription,
        totalModules: course.totalModules,
        totalVideos: course.totalVideos,
        slug: course.slug,
        modules: course.modules,
      }));

      setCourses(formattedCourses);
    } catch {
      console.error("Error fetching courses");
    }
  };

  // Keep deprecated catalog code available without loading it on the public site.
  useEffect(() => {
    fetchProducts();
    if (SITE_FEATURES.coaching) fetchCoachings();
    if (SITE_FEATURES.courses) fetchCourses();
  }, []);

  return (
    <ShopContext.Provider
      value={{
        products,
        coachings,
        courses,
        fetchProducts,
        fetchCoachings,
        fetchCourses,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
