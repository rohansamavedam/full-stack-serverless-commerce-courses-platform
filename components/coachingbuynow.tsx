import { useState } from 'react';
import { toast } from 'react-toastify';

export default function CoachingBuyNow({ coaching }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCoachingCheckout = async () => {
    if (isProcessing) return; // Prevent multiple clicks

    setIsProcessing(true); // Start loading state

    try {
      const response = await fetch('/api/coaching_checkout_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coaching }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate coaching checkout.');
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe hosted checkout page
    } catch {
      toast.error('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false); // End loading state
    }
  };

  return (
    <div>
      <button
        onClick={handleCoachingCheckout}
        className={`mt-4 w-full py-2 rounded ${
          isProcessing
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-gray-700 text-white hover:bg-gray-600'
        }`}
        disabled={isProcessing}
      >
        {isProcessing ? 'Processing...' : 'Buy Now'}
      </button>
    </div>
  );
}
