import { useState } from 'react';
import { toast } from 'react-toastify';

export default function VideoBuyNow({ video }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleVideoCheckout = async () => {
    console.log("here")
    if (isProcessing) return; // Prevent double processing

    setIsProcessing(true); // Start loading state

    try {
      const response = await fetch('/api/video_checkout_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate video checkout.');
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
    <div>
      <button
        onClick={handleVideoCheckout}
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
