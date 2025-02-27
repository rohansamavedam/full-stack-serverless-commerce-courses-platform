import KailashLayout from "@/components/kailashlayout";
import { useState } from "react";
import { toast } from "react-toastify";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";

export default function DonatePage() {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setAmount(value);
  };

  const handleDonate = async () => {
    if (isProcessing || !amount || parseFloat(amount) <= 0) return; // Prevent invalid or duplicate submissions

    setIsProcessing(true); // Start loading state

    try {
      const response = await fetch("/api/donate_checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donate: { note: note, amount: String(amount) } }),
      });

      if (!response.ok) {
        throw new Error("Failed to initiate donation.");
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe hosted page
    } catch (error) {
      console.error("Error during donation:", error);
      toast.error("Donation failed. Please try again.");
    } finally {
      setIsProcessing(false); // End loading state
    }
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        {/* Main Content */}
        <div className="flex-grow px-4 py-12">
          <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3 mx-auto bg-white p-6 rounded-lg shadow-lg">
            {/* Header */}
            <div className="flex items-center mb-6">
              <img
                src="/shivakailash.jpg" // Replace with the actual image URL
                alt="Shiva Shambho"
                className="w-12 h-12 rounded-full"
              />
              <div className="ml-3">
                <h1 className="text-lg font-bold">Shiva Shambho</h1>
                <p className="text-sm text-gray-500">@ShivaShambhoKailash</p>
              </div>
            </div>

            {/* Donation Form */}
            <div className="space-y-6">
              {/* You Send */}
              <div>
                <label className="block text-sm font-bold text-gray-600">You Send</label>
                <div className="flex items-center mt-1">
                  <input
                    value={amount}
                    onChange={handleAmountChange}
                    placeholder="0.00"
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg text-xl font-semibold"
                  />
                  <span className="ml-2 text-gray-500 text-lg">USD</span>
                </div>
              </div>

              {/* Note */}
              <div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write a note..."
                  className="w-full border border-gray-300 px-3 py-2 rounded-lg"
                  rows={3}
                ></textarea>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center">
                <button
                  onClick={handleDonate}
                  className={`bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 ${
                    isProcessing ? "cursor-not-allowed" : ""
                  }`}
                  disabled={!amount || parseFloat(amount) <= 0 || isProcessing}
                >
                  {isProcessing ? "Processing..." : "Donate"}
                </button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
