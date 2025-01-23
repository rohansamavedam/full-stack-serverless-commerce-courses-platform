import KailashLayout from '@/components/kailashlayout';
import ProductBuyNow from '@/components/productbuynow';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { BsCart3 } from "react-icons/bs";

export default function Item() {
  const router = useRouter();
  const slug = router.query.slug;
  const { products, addToCart } = useShop();

  // Find product by name (convert name to slug to match)
  const product = products.find(
    (product) => product.name.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product?.images[0]); // Default to first image

  if (!product) {
    return <p>Product not found.</p>;
  }

  const handleQuantityChange = (e) => {
    const value = Math.max(1, parseInt(e.target.value) || 1); // Minimum quantity of 1
    setQuantity(value);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity); // Add quantity items to the cart
  };

  const handleImageClick = (image) => {
    setSelectedImage(image); // Update the main image
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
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
            {/* Main Image */}
            <img
              src={selectedImage}
              alt={product.name}
              className="mb-4 max-w-md border border-gray-200"
            />

            {/* Image Selector */}
            <div className="flex gap-4">
              {product.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className={`w-14 h-14 object-cover cursor-pointer border ${
                    selectedImage === image ? 'border-blue-500' : 'border-gray-300'
                  }`}
                  onClick={() => handleImageClick(image)}
                />
              ))}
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

            {/* Price */}
            <p className="text-2xl font-semibold">${product.price}</p>
            {product.inventory <= 0 && (
              <p className="text-red-500 text-sm font-bold">Out of Stock</p>
            )}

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
                disabled={product.inventory <= 0}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center mt-4 gap-2">
              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className={`flex items-center justify-center border border-gray-300 w-1/4 py-2 rounded hover:bg-gray-200 ${
                  product.inventory <= 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-transparent text-gray-700'
                }`}
                disabled={product.inventory <= 0}
              >
                <BsCart3 className="text-lg" />
              </button>

              {/* Buy Now Button */}
              <ProductBuyNow product={product} quantity={quantity} />
            </div>

            {/* Accordion */}
            <div className="mt-6">
              <details className="mb-2">
                <summary className="cursor-pointer text-lg">RETURN & REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{product.returnPolicy}</p>
              </details>
              <details>
                <summary className="cursor-pointer text-lg">SHIPPING INFO</summary>
                <p className="text-gray-600 mt-2">{product.shippingInfo}</p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </KailashLayout>
  );
}
