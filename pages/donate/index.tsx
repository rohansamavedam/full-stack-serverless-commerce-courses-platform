import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import { useState } from "react";
import { toast } from "react-toastify";
import type React from "react";

type OgMeta = {
  title: string;
  description: string;
  url: string;
  image: string;
};

type Props = {
  ssrOg: OgMeta;
};

export default function DonatePage({ ssrOg }: Props) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(e.target.value);
  };

  const handleDonate = async () => {
    if (isProcessing || !amount || parseFloat(amount) <= 0) return;

    setIsProcessing(true);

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
      window.location.href = data.url;
    } catch (error) {
      console.error("Error during donation:", error);
      toast.error("Donation failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* OG tags rendered on first HTML response (SSR) */}
      <Head>
        <title key="title">{ssrOg.title}</title>
        <meta name="description" content={ssrOg.description} key="description" />
        <link rel="canonical" href={ssrOg.url} key="canonical" />

        <meta property="og:type" content="website" key="og:type" />
        <meta property="og:title" content={ssrOg.title} key="og:title" />
        <meta
          property="og:description"
          content={ssrOg.description}
          key="og:description"
        />
        <meta property="og:url" content={ssrOg.url} key="og:url" />
        <meta property="og:image" content={ssrOg.image} key="og:image" />

        <meta
          name="twitter:card"
          content="summary_large_image"
          key="twitter:card"
        />
        <meta name="twitter:title" content={ssrOg.title} key="twitter:title" />
        <meta
          name="twitter:description"
          content={ssrOg.description}
          key="twitter:description"
        />
        <meta name="twitter:image" content={ssrOg.image} key="twitter:image" />
      </Head>

      <div
        className="flex flex-col bg-gradient-to-b from-slate-50 via-indigo-50/30 to-slate-50"
        style={{ minHeight: `calc(100vh - ${headerOffset})` }}
      >
        {/* Main Content */}
        <div className="flex-grow px-4 py-12 flex items-center justify-center">
          <div className="w-full max-w-[500px] mx-auto">
            <div className="bg-white/95 backdrop-blur-sm border border-slate-100 shadow-2xl rounded-2xl p-8">
              {/* Header */}
              <div className="flex items-center mb-6">
                <div className="relative">
                  <img
                    src="https://shivakailash-images.s3.us-east-1.amazonaws.com/shivakailash.jpg"
                    alt="Shiva Shambho"
                    className="w-24 h-24 rounded-full object-cover ring-2 ring-indigo-100 shadow-md"
                  />
                </div>
                <div className="ml-4">
                  <h1 className="text-xl font-semibold text-slate-900">
                    Support Shiva Kailash Shambho
                  </h1>
                  <p className="text-sm text-gray-500">@ShivaKailashShambho</p>
                </div>
              </div>

              {/* Donation Form */}
              <div className="space-y-6 mt-4">
                {/* You Send */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700">
                    You Send
                  </label>
                  <div className="flex items-center mt-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      step="1"
                      value={amount}
                      onChange={handleAmountChange}
                      placeholder="E.g. 999.99"
                      className="w-full border border-gray-300 px-3 py-2 rounded-lg text-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <span className="ml-2 text-gray-500 text-base font-medium">
                      USD
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    Enter any amount.
                  </p>
                </div>

                {/* Note */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Note (optional)
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share a message…"
                    className="w-full border border-gray-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    rows={3}
                  />
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button
                    onClick={handleDonate}
                    className={`w-full inline-flex justify-center items-center bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition ${
                      isProcessing ? "cursor-not-allowed" : ""
                    }`}
                    disabled={
                      !amount || parseFloat(amount) <= 0 || isProcessing
                    }
                  >
                    {isProcessing ? "Processing..." : "Support"}
                  </button>

                  <p className="flex items-center justify-center text-[11px] text-gray-500">
                    <span className="mr-1" aria-hidden>
                      🔒
                    </span>
                    Payments are processed securely by Stripe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </KailashLayout>
  );
}

/**
 * SSR: Provide OG data for crawlers/social previews.
 */
export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://shivakailash.com";

  const path = ctx.resolvedUrl?.split("?")[0] || "/donate";

  const ssrOg: OgMeta = {
    title: "Donate to Shiva Kailash Shambho",
    description: "Support Shiva Kailash Shambho.",
    url: `${baseUrl}${path}`,
    image:
      "https://shivakailash-images.s3.us-east-1.amazonaws.com/shivakailash.jpg",
  };

  return { props: { ssrOg } };
};
