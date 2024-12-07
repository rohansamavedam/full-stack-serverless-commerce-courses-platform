import { useShop } from '@/context/ShopContext';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Item() {
  const router = useRouter();
  const id = router.query.slug;
  const { products, addToCart } = useShop();

  const product = products.find((product) => product.id.toString() === id);

  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return <p>Product not found.</p>;
  }

  const handleQuantityChange = (e) => {
    const value = Math.max(1, parseInt(e.target.value) || 1); // Minimum quantity of 1
    setQuantity(value);
  };

  const handleAddToCart = () => {
    console.log("Add to Cart button clicked")
    addToCart(product, quantity); // Add quantity items to the cart
  };

  return (
    <div className="px-20 py-10">
      <div className="mb-6 text-sm">
        <span className="cursor-pointer hover:underline" onClick={() => router.push('/shop')}>
          Shop
        </span>{' '}
        / <span>{product.name}</span>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row lg:items-start gap-2 max-w-5xl mx-auto">
        {/* Left Column - Image and Details */}
        <div className="flex flex-col w-full lg:w-2/4">
          <img src={product.image} alt={product.name} className="mb-4 max-w-md" />

          {/* Image Selector */}
          <div className="flex gap-4">
            <img src={product.image} alt="Thumbnail" className="w-14 h-14 object-cover cursor-pointer" />
            <img src={product.image} alt="Thumbnail" className="w-14 h-14 object-cover cursor-pointer" />
            <img src={product.image} alt="Thumbnail" className="w-14 h-14 object-cover cursor-pointer" />
          </div>

          {/* Product Description */}
          <div className="mt-4">
            <p>{product.description}</p>
          </div>
        </div>

        {/* Right Column - Product Details */}
        <div className="flex flex-col w-full lg:w-1/3 gap-3 lg:ml-4">
          {/* Product Name */}
          <h1 className="text-2xl font-bold">{product.name}</h1>

          {/* Product ID */}
          <p className="text-sm">SKU: {product.id}</p>

          {/* Price */}
          <p className="text-2xl font-semibold">${product.price}</p>

          {/* Quantity Selector */}
          <div className="flex items-center gap-4">
            <label htmlFor="quantity" className="text-gray-600">
              Quantity:
            </label>
            <input
              type="number"
              id="quantity"
              value={quantity}
              onChange={handleQuantityChange}
              className="w-16 border border-gray-300 px-2 py-1 text-center"
              min="1"
            />
          </div>

          {/* Add to Cart Button */}
          <button 
            onClick={handleAddToCart}
            className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600 mt-4"
          >
            Add to Cart
          </button>

          {/* Accordion */}
          <div className="mt-6">
            <details className="mb-2">
              <summary className="cursor-pointer text-lg">PRODUCT INFO</summary>
              <p className="text-gray-600 mt-2">
                This is a high-quality product made with care and precision to ensure the best experience.
              </p>
            </details>
            <details className="mb-2">
              <summary className="cursor-pointer text-lg">RETURN & REFUND POLICY</summary>
              <p className="text-gray-600 mt-2">
                Returns are accepted within 30 days of purchase. Refunds will be processed within 5 business days.
              </p>
            </details>
            <details>
              <summary className="cursor-pointer text-lg">SHIPPING INFO</summary>
              <p className="text-gray-600 mt-2">
                We offer worldwide shipping. Estimated delivery time is 5-10 business days.
              </p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
