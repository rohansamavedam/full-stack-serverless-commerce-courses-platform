// components/CourseBuyNow.tsx
import { useState } from "react";
import { toast } from "react-toastify";

type CourseBuyNowProps = {
  course: {
    id: string;
    title: string;
    price: number;
    slug?: string;
    productImage?: string;
    coverImage?: string;
  };
};

export default function CourseBuyNow({ course }: CourseBuyNowProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCourseCheckout = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      const response = await fetch("/api/courses_checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course }),
      });

      if (!response.ok) {
        throw new Error("Failed to initiate course checkout.");
      }

      const data = await response.json();
      window.location.href = data.url;
    } catch (err) {
      console.error("Checkout failed:", err);
      toast.error("Checkout failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <button
      onClick={handleCourseCheckout}
      disabled={isProcessing}
      className={`
        mt-2 inline-flex items-center justify-center
        rounded-md px-6 py-2 text-base font-semibold

        bg-white/30 backdrop-blur-sm
        border border-white/60
        text-white

        hover:bg-white/50 hover:border-white
        transition-all duration-200 shadow-sm

        ${isProcessing ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}
      `}
    >
      {isProcessing ? "Processing..." : "Buy Now"}
    </button>
  );
}
