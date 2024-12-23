import { useRouter } from "next/router";
import { useEffect } from "react";
import Image from "next/image";

export default function SuccessPage() {
  const router = useRouter();
  const { sessionId, totalAmount, currency } = router.query;

  useEffect(() => {
    if (!router.isReady) return;

    if (
      !sessionId ||
      !totalAmount ||
      !currency ||
      Array.isArray(sessionId) ||
      Array.isArray(totalAmount) ||
      Array.isArray(currency)
    ) {
      router.replace("/");
    }
  }, [router.isReady, sessionId, totalAmount, currency, router]);

  if (
    !router.isReady ||
    !sessionId ||
    !totalAmount ||
    !currency ||
    Array.isArray(sessionId) ||
    Array.isArray(totalAmount) ||
    Array.isArray(currency)
  ) {
    return <p>Loading...</p>;
  }

  return (
    <div className="relative min-h-screen">
      {/* Background Image */}
      <Image
        src="/kailash.jpeg"
        alt="Kailash Mountain"
        layout="fill"
        objectFit="cover"
        priority
        className="z-0"
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center min-h-screen px-4 pt-20" style={{ paddingTop: "60px" }}>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Thank you for your purchase!</h1>
        <div className="bg-white shadow-lg rounded-lg p-6 text-center">
          <p className="text-lg font-medium text-gray-600 mb-2">
            Your order has been successfully placed.
          </p>
          <p className="text-sm text-gray-500 mb-4">
            <strong>Order ID:</strong> {sessionId}
          </p>
          <p className="text-xl font-semibold text-gray-800 mb-2">
            Total: ${parseFloat(totalAmount).toFixed(2)} {currency.toUpperCase()}
          </p>
          <p className="text-gray-600">We will email you the details shortly.</p>
          <p className="mt-4 text-gray-600">
            For any inquiries, please email:{" "}
            <a
              href="mailto:shivakailash114@gmail.com"
              className="text-blue-500 underline"
            >
              Contact: shivakailash114@gmail.com
            </a>
          </p>
        </div>
        <button
          className="mt-6 px-6 py-2 font-semibold rounded-lg bg-gray-700 text-white hover:bg-gray-600"
          onClick={() => router.push("/shop")}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
