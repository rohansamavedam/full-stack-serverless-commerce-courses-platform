import { useRouter } from "next/router";
import { useEffect } from "react";
import KailashLayout from "@/components/kailashlayout";

export default function DonationSuccessPage() {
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
    <KailashLayout isOpacityEnabled={true}>
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center px-4 pt-20" style={{ paddingTop: "60px" }}>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Thank you for your donation!</h1>
        <div className="bg-white p-6 text-center">
          <p className="text-sm text-gray-500 mb-4">
            <strong>Donation ID:</strong> {sessionId}
          </p>
          <p className="text-xl font-semibold text-gray-800 mb-2">
            Amount Donated: ${parseFloat(totalAmount).toFixed(2)} {currency.toUpperCase()}
          </p>
          <p className="mt-4 text-gray-600">
            For any inquiries, please email:{" "}
            <a
              href="mailto:shivakailash114@gmail.com"
              className="text-blue-500 underline"
            >
              shivakailash114@gmail.com
            </a>
          </p>
        </div>
        <button
          className="mt-6 px-6 py-2 font-semibold rounded-md bg-gray-700 text-white hover:bg-gray-600"
          onClick={() => router.push("/")}
        >
          Go to Homepage
        </button>
      </div>
    </KailashLayout>
  );
}
