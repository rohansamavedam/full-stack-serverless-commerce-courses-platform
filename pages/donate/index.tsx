import KailashLayout from "@/components/kailashlayout";
import Footer from "@/components/footer";
import { useBanner } from "@/context/bannerContext";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import { useState } from "react";
import { toast } from "react-toastify";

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

  const handleAmountChange = (e) => {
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
        className="flex flex-col"
        style={{ minHeight: `calc(100vh - ${headerOffset})` }}
      >
        {/* Main Content */}
        <div className="flex-grow px-4 py-12">
          <div className="w-full sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3 mx-auto bg-white p-6 rounded-lg shadow-lg">
            {/* Header */}
            <div className="flex items-center mb-6">
              <img
                src="/shivakailash.jpg"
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
                <label className="block text-sm font-bold text-gray-600">
                  You Send
                </label>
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
                />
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

/**
 * SSR: Provide OG data for crawlers/social previews.
 */
export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://shivakailash.com";

  // If this page is /donate, ctx.resolvedUrl is usually "/donate"
  const path = ctx.resolvedUrl?.split("?")[0] || "/donate";

  const ssrOg: OgMeta = {
    title: "Donate to Shiva Kailash Shambho",
    description:
      "Support Shiva Kailash Shambho",
    url: `${baseUrl}${path}`,
    image:
      "https://shivakailash-images.s3.us-east-1.amazonaws.com/shivakailash.jpg",
  };

  return { props: { ssrOg } };
};
