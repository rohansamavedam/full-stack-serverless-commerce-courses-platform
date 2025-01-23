import { useState } from 'react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';

export default function ProductBuyNow({ product, quantity }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  const handleBuyNow = async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    try {
      // Inventory check
      if (quantity > product.inventory) {
        toast.error('The selected quantity exceeds available inventory.');
        setIsProcessing(false);
        return;
      }

      const itemBeingBought = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        images: product.images
      }
      const cart = [itemBeingBought]

      const response = await fetch('/api/checkout_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to initiate checkout.');
      }
  
      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe hosted page
    } catch {
      toast.error('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false); // End loading state
    }
  };

  return (
    <button
      onClick={handleBuyNow}
      className={`w-3/4 py-2 rounded text-white ${
        product.inventory <= 0 || isProcessing
          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
          : 'bg-gray-700 hover:bg-gray-600'
      }`}
      disabled={product.inventory <= 0 || isProcessing}
    >
      {isProcessing ? 'Processing...' : 'Buy Now'}
    </button>
  );
}
