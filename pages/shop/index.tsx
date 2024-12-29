import Link from 'next/link';
import { useShop } from '@/context/shopContext';
import { useState, useEffect } from 'react';

// Function to generate slug from product name
const generateSlug = (name) => name.toLowerCase().replace(/\s+/g, '-');

export default function Shop() {
  const { products } = useShop();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (products.length) {
      setIsLoading(false);
    }
  }, [products]);

  return (
    <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 84px)' }} >
      {/* Main Content */}
      <div className="flex-grow px-20 py-10">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <svg
              className="animate-spin h-10 w-10 text-blue-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              ></path>
            </svg>
          </div>
        ) : products.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-lg text-gray-500">No products to list.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link href={`/shop/${generateSlug(product.name)}`} key={product.id}>
                <div className="p-4 cursor-pointer">
                  <img
                    src={product.images && product.images[0] ? product.images[0] : '/placeholder.png'} // Safely access the first image
                    alt={product.name}
                    className="h-50 w-50 object-cover mb-6"
                  />
                  <h2 className="text-sm font-bold">{product.name}</h2>
                  <p className="text-sm">${product.price}.00</p>
                  {product.inventory <= 0 && (
                    <p className="text-sm text-red-500 font-bold">Out of Stock</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Sticky Footer */}
      <footer className="bg-white text-gray-800 py-4 sticky bottom-0">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
          {/* Copyright */}
          <div className="text-sm">
            © {new Date().getFullYear()} Shiva Kailash Shambho
          </div>

          {/* Contact and Links */}
          <div className="text-sm text-center md:text-right">
            <p className="mb-2">
              Contact:{" "}
              <a
                href="mailto:shivakailash114@gmail.com"
                className="hover:underline"
              >
                shivakailash114@gmail.com
              </a>
            </p>
            <div className="flex flex-wrap gap-4 justify-center md:justify-end">
              <Link href="/privacy-policy" className="hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="hover:underline">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
