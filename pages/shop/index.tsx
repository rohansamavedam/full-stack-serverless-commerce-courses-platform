import Link from 'next/link';
import { useShop } from '@/context/shopContext';
import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';

// Function to generate slug from product name
const generateSlug = (name) => name.toLowerCase().replace(/\s+/g, '-');

export default function Shop() {
  const { products } = useShop();
  const [isLoading, setIsLoading] = useState(true);
  const [sortedProducts, setSortedProducts] = useState([]);

  useEffect(() => {
    if (products.length) {
      const sorted = [...products].sort((a, b) => {
        // Push out-of-stock items to the end
        if (a.inventory <= 0 && b.inventory > 0) return 1;
        if (a.inventory > 0 && b.inventory <= 0) return -1;

        // Sort by price descending for in-stock items
        return b.price - a.price;
      });
      setSortedProducts(sorted);
      setIsLoading(false);
    }
  }, [products]);

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 85.02px)' }}>
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">No products to list.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <Link href={`/shop/${generateSlug(product.name)}`} key={product.id}>
                  <div className="relative p-4 cursor-pointer">
                    {/* Scarcity Flag */}
                    {product.inventory > 0 && product.inventory <= 3 && (
                      <div className="absolute top-0 left-0 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-br-lg">
                        ONLY {product.inventory} LEFT
                      </div>
                    )}
                    <img
                      src={product.images && product.images[0] ? product.images[0] : '/placeholder.png'} // Safely access the first image
                      alt={product.name}
                      className="h-50 w-50 object-cover mb-6"
                    />
                    <h2 className="text-lg font-bold">{product.name}</h2>
                    <p className="text-lg">${product.price}.00</p>
                    {product.inventory <= 0 && (
                      <p className="text-sm text-red-500 font-bold">Out of Stock</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
