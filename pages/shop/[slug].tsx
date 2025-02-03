import KailashLayout from '@/components/kailashlayout';
import ProductBuyNow from '@/components/productbuynow';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { BsCart3 } from "react-icons/bs";
import Script from 'next/script';
import CountdownTimer from '@/components/countdowntimer';

export default function Item() {
  const router = useRouter();
  const slug = router.query.slug;
  const { products, addToCart } = useShop();

  // Find the product from context
  const foundProduct = products.find(
    (p) => p.name.toLowerCase().replace(/\s+/g, '-') === slug
  );

  // Store the product in local state so we can update sale info
  const [localProduct, setLocalProduct] = useState(foundProduct);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(localProduct?.images[0]);

  useEffect(() => {
    // If product changes in context or slug changes, reset local state
    if (foundProduct) {
      setLocalProduct(foundProduct);
      setSelectedImage(foundProduct.images[0]);
    }
  }, [foundProduct]);

  if (!localProduct) {
    return <p>Product not found.</p>;
  }

  // Determine if product is on sale
  const onSale =
    localProduct.salePrice != null &&
    localProduct.saleEndDate != null &&
    localProduct.inventory > 0 &&
    new Date(localProduct.saleEndDate) > new Date();

  // Handle countdown timer end
  const handleTimerEnd = () => {
    setLocalProduct((prev) => ({
      ...prev,
      salePrice: null,
      saleEndDate: null,
    }));
  };

  const handleQuantityChange = (e) => {
    const value = Math.max(1, parseInt(e.target.value) || 1);
    setQuantity(value);
  };

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  // Modified to handle sale price if on sale
  const handleAddToCart = () => {
    // If on sale, override product price
    const finalProduct = {
      ...localProduct,
      price: onSale ? localProduct.salePrice : localProduct.price,
    };

    addToCart(finalProduct, quantity);
  };

  // Filter out empty video IDs
  const validVideos = (localProduct.embedVideos || [])
    .slice(0, 3)
    .filter((videoId) => videoId.trim() !== "");

  return (
    <KailashLayout isOpacityEnabled={true}>
      <Script src="https://www.youtube.com/iframe_api" strategy="lazyOnload" />
      <div className="px-20 py-10">
        <div className="mb-6 text-sm">
          <span
            className="cursor-pointer hover:underline"
            onClick={() => router.push('/shop')}
          >
            Shop
          </span>{' '}
          / <span>{localProduct.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start gap-2 max-w-5xl mx-auto">
          {/* Left Column */}
          <div className="flex flex-col w-full lg:w-2/4">
            <img
              src={selectedImage}
              alt={localProduct.name}
              className="mb-4 max-w-md border border-gray-200"
            />
            <div className="flex gap-4">
              {localProduct.images.map((image, index) => (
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
            <div className="mt-4">
              <p>{localProduct.description}</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col w-full lg:w-1/3 gap-3 lg:ml-4">
            <h1 className="text-2xl font-bold">{localProduct.name}</h1>

            {/* Sale vs. Regular Price */}
            {onSale ? (
              <div className="text-2xl flex items-baseline gap-2">
                <span className="line-through text-gray-500">${localProduct.price}</span>
                <span className="font-semibold">${localProduct.salePrice}</span>
              </div>
            ) : (
              <p className="text-2xl font-semibold">${localProduct.price}</p>
            )}

            {/* Out of stock? */}
            {localProduct.inventory <= 0 && (
              <p className="text-red-500 text-sm font-bold">Out of Stock</p>
            )}

            {/* Quantity */}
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
                disabled={localProduct.inventory <= 0}
              />
            </div>

            {/* Countdown Timer if on sale */}
            {onSale && (
              <div className="text-red-600 text-sm font-bold mt-2">
                <CountdownTimer
                  endDate={localProduct.saleEndDate}
                  shortForm={false}
                  onTimerEnd={handleTimerEnd}
                />
              </div>
            )}

            <div className="flex items-center mt-4 gap-2">
              <button
                onClick={handleAddToCart}
                className={`flex items-center justify-center border border-gray-300 w-1/4 py-2 rounded hover:bg-gray-200 ${
                  localProduct.inventory <= 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-transparent text-gray-700'
                }`}
                disabled={localProduct.inventory <= 0}
              >
                <BsCart3 className="text-lg" />
              </button>
              <ProductBuyNow product={localProduct} quantity={quantity} />
            </div>

            {/* Accordion */}
            <div className="mt-6">
              <details className="mb-2">
                <summary className="cursor-pointer text-lg">RETURN & REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{localProduct.returnPolicy}</p>
              </details>
              <details>
                <summary className="cursor-pointer text-lg">SHIPPING INFO</summary>
                <p className="text-gray-600 mt-2">{localProduct.shippingInfo}</p>
              </details>
            </div>
          </div>
        </div>

        {/* Video Embeds Section */}
        {validVideos.length > 0 && (
          <div className="mt-10 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-3">Related Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {validVideos.map((videoId, index) => (
                <iframe
                  key={index}
                  className="w-full h-48"
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={`YouTube video player ${index + 1}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ))}
            </div>
          </div>
        )}
      </div>
    </KailashLayout>
  );
}
