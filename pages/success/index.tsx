import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

export default function SuccessPage() {
  const router = useRouter();
  const { payment_intent_client_secret } = router.query; // Retrieved from the query string
  const [orderStatus, setOrderStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (payment_intent_client_secret) {
      // Fetch order details from backend
      fetch(`/api/check-order-status?payment_intent_client_secret=${payment_intent_client_secret}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Failed to fetch order status.');
          }
          return response.json();
        })
        .then((data) => {
          setOrderStatus(data.orderStatus); // E.g., "Processed", "Pending"
        })
        .catch((error) => {
          console.error(error);
          toast.error('Failed to retrieve order status.');
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [payment_intent_client_secret]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg">Processing your order...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      {orderStatus === 'Processed' ? (
        <>
          <h1 className="text-2xl font-bold">Thank you for your order!</h1>
          <p className="text-gray-700 mt-4">Your order has been successfully processed.</p>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-bold">Thank you for your payment!</h1>
          <p className="text-gray-700 mt-4">We’re currently processing your order.</p>
          <p className="text-gray-600">Check back later for updates or contact us if needed.</p>
        </>
      )}

      <button
        onClick={() => router.push('/shop')}
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Continue Shopping
      </button>
    </div>
  );
}
