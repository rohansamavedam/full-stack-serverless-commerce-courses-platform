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
    if (isProcessing) return; // Prevent multiple clicks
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
      window.location.href = data.url; // Redirect to Stripe Checkout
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
      className={`mt-3 inline-flex items-center justify-center rounded-md border border-white/70 px-4 py-2 text-sm text-white hover:bg-white/10 ${
        isProcessing ? "opacity-70 cursor-not-allowed" : ""
      }`}
    >
      {isProcessing ? "Processing..." : `Get the ${course.title} course`}
    </button>
  );
}
