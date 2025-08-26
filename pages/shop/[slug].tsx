import Head from 'next/head';
import KailashLayout from '@/components/kailashlayout';
import ProductBuyNow from '@/components/productbuynow';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { BsCart3 } from "react-icons/bs";
import Script from 'next/script';
import CountdownTimer from '@/components/countdowntimer';
import type { GetServerSideProps } from "next";

type SSR = { title: string; description: string; url: string; image: string };

/* ---------- helpers for typed, lint-safe response parsing ---------- */
type ProductSSR = { name?: string; description?: string; image?: string };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null;

const firstString = (...vals: unknown[]): string | undefined =>
  vals.find((v): v is string => typeof v === 'string');

async function readProductFromResponse(res: Response): Promise<ProductSSR | null> {
  const text = await res.text();

  // Parse outer JSON (proxy or non-proxy)
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }

  // Non-proxy: { statusCode, body: "…json…" }
  let payload: unknown = parsed;
  if (isRecord(parsed) && typeof parsed.body === 'string') {
    try {
      payload = JSON.parse(parsed.body) as unknown;
    } catch {
      payload = null;
    }
  }

  if (!isRecord(payload)) return null;

  // Proxy may wrap in { product: {...} }
  if (isRecord(payload.product)) payload = payload.product as unknown;

  if (!isRecord(payload)) return null;

  const name = firstString(payload.name);
  const description = firstString(payload.description);
  const image = firstString(payload.image, payload.imageUrl, payload.shareImageUrl);

  return { name, description, image };
}
/* ------------------------------------------------------------------- */

export const getServerSideProps: GetServerSideProps<{ ssrOg: SSR }> = async (ctx) => {
  const { slug } = ctx.params as { slug: string };

  const site = "https://shivakailash.com";

  // Use server env first; fall back to NEXT_PUBLIC if that’s what you have today
  const apiBase =
    process.env.SHIVA_KAILASH_API_PATH || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH;
  const apiKey =
    process.env.SHIVA_KAILASH_API_KEY || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY;

  let name: string | undefined;
  let description: string | undefined;
  let image: string | undefined;

  if (apiBase) {
    const endpoint = `${apiBase.replace(/\/+$/, "")}/product?slug=${encodeURIComponent(slug)}`;

    try {
      const resp = await fetch(endpoint, {
        method: "GET",
        headers: apiKey ? { "x-api-key": apiKey } : undefined,
      });

      const data = await readProductFromResponse(resp);
      if (data) {
        name = data.name;
        description = data.description;
        image = data.image;
      }
    } catch (e) {
      console.error("SSR product fetch error:", e);
    }
  } else {
    console.warn("SSR: SHIVA_KAILASH_API_PATH not set");
  }

  // Build OG data. Never 404 the whole page just because the API failed.
  const titleFromSlug = slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const title = name
    ? `${name} - Buy Now | Shiva Kailash Shambho`
    : `${titleFromSlug} | Shiva Kailash Shambho`;

  const desc = (description || "Shop at Shiva Kailash Shambho.").slice(0, 160);

  const img =
    image && /^https?:\/\//i.test(image)
      ? image
      : `${site}/images/shop/default-share.jpg`;

  return {
    props: {
      ssrOg: {
        title,
        description: desc,
        url: `${site}/shop/${encodeURIComponent(slug)}`,
        image: img,
      },
    },
  };
};

export default function Item({ ssrOg }: { ssrOg: SSR }) {
  const router = useRouter();
  const slug = router.query.slug as string | undefined;
  const { products, addToCart } = useShop();

  const foundProduct = products.find(
    (p) => p.name.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [localProduct, setLocalProduct] = useState(foundProduct);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(localProduct?.images[0]);

  useEffect(() => {
    if (foundProduct) {
      setLocalProduct(foundProduct);
      setSelectedImage(foundProduct.images[0]);
    }
  }, [foundProduct]);

  if (!localProduct) {
    return (
      <KailashLayout isOpacityEnabled={true}>
        <Head>
          {/* Ensure OG/Twitter still correct even if client data hasn't loaded */}
          <title key="title">{ssrOg.title}</title>
          <meta name="description" content={ssrOg.description} key="description" />
          <link rel="canonical" href={ssrOg.url} key="canonical" />

          <meta property="og:type" content="video.other" key="og:type" />
          <meta property="og:title" content={ssrOg.title} key="og:title" />
          <meta property="og:description" content={ssrOg.description} key="og:description" />
          <meta property="og:url" content={ssrOg.url} key="og:url" />
          <meta property="og:image" content={ssrOg.image} key="og:image" />

          <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
          <meta name="twitter:title" content={ssrOg.title} key="twitter:title" />
          <meta name="twitter:description" content={ssrOg.description} key="twitter:description" />
          <meta name="twitter:image" content={ssrOg.image} key="twitter:image" />
        </Head>
        <p className="px-20 py-10">Product not found.</p>
      </KailashLayout>
    );
  }

  const onSale =
    localProduct.salePrice != null &&
    localProduct.saleEndDate != null &&
    localProduct.inventory > 0 &&
    new Date(localProduct.saleEndDate) > new Date();

  const handleTimerEnd = () => {
    setLocalProduct((prev) => ({
      ...prev!,
      salePrice: null,
      saleEndDate: null,
    }));
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, parseInt(e.target.value) || 1);
    setQuantity(value);
  };

  const handleImageClick = (image: string) => {
    setSelectedImage(image);
  };

  const handleAddToCart = () => {
    const finalProduct = {
      ...localProduct,
      price: onSale ? localProduct.salePrice : localProduct.price,
    };
    addToCart(finalProduct, quantity);
  };

  const validVideos = (localProduct.embedVideos || [])
    .slice(0, 3)
    .filter((videoId: string) => videoId.trim() !== "");

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Server-rendered SEO (uses ssrOg so scrapers get correct image) */}
      <Head>
        <title key="title">{ssrOg.title}</title>
        <meta name="description" content={ssrOg.description} key="description" />
        <link rel="canonical" href={ssrOg.url} key="canonical" />

        <meta property="og:type" content="product" key="og:type" />
        <meta property="og:title" content={ssrOg.title} key="og:title" />
        <meta property="og:description" content={ssrOg.description} key="og:description" />
        <meta property="og:url" content={ssrOg.url} key="og:url" />
        <meta property="og:image" content={ssrOg.image} key="og:image" />

        <meta name="twitter:card" content="summary_large_image" key="twitter:card" />
        <meta name="twitter:title" content={ssrOg.title} key="twitter:title" />
        <meta name="twitter:description" content={ssrOg.description} key="twitter:description" />
        <meta name="twitter:image" content={ssrOg.image} key="twitter:image" />
      </Head>

      <Script src="https://www.youtube.com/iframe_api" strategy="lazyOnload" />
      <div className="px-20 py-10">
        <div className="mb-6 text-sm">
          <span className="cursor-pointer hover:underline" onClick={() => router.push('/shop')}>
            Shop
          </span>{' '}
          / <span>{localProduct.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start gap-2 max-w-5xl mx-auto">
          {/* Left Column */}
          <div className="flex flex-col w-full lg:w-2/4">
            <img
              src={selectedImage}
              alt={localProduct.name}
              className="mb-4 max-w-md border border-gray-200"
            />
            <div className="flex gap-4">
              {localProduct.images.map((image: string, index: number) => (
                <img
                  key={index}
                  src={image}
                  alt={`Thumbnail ${index + 1}`}
                  className={`w-14 h-14 object-cover cursor-pointer border ${selectedImage === image ? 'border-blue-500' : 'border-gray-300'}`}
                  onClick={() => handleImageClick(image)}
                />
              ))}
            </div>
            <div className="mt-4">
              <p>{localProduct.description}</p>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col w-full lg:w-1/3 gap-3 lg:ml-4">
            <h1 className="text-2xl font-bold">{localProduct.name}</h1>

            {onSale ? (
              <div className="text-2xl flex items-baseline gap-2">
                <span className="line-through text-gray-500">${localProduct.price}</span>
                <span className="font-semibold">${localProduct.salePrice}</span>
              </div>
            ) : (
              <p className="text-2xl font-semibold">${localProduct.price}</p>
            )}

            {localProduct.inventory <= 0 && (
              <p className="text-red-500 text-sm font-bold">Out of Stock</p>
            )}

            <div className="flex items-center gap-4">
              <label htmlFor="quantity" className="text-gray-600">Quantity:</label>
              <input
                type="number"
                id="quantity"
                value={quantity}
                onChange={handleQuantityChange}
                className="w-16 border border-gray-300 px-2 py-1 text-center"
                min="1"
                disabled={localProduct.inventory <= 0}
              />
            </div>

            {onSale && (
              <div className="text-red-600 text-sm font-bold mt-2">
                <CountdownTimer endDate={localProduct.saleEndDate} shortForm={false} onTimerEnd={handleTimerEnd} />
              </div>
            )}

            <div className="flex items-center mt-4 gap-2">
              <button
                onClick={handleAddToCart}
                className={`flex items-center justify-center border border-gray-300 w-1/4 py-2 rounded hover:bg-gray-200 ${
                  localProduct.inventory <= 0 ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-transparent text-gray-700'
                }`}
                disabled={localProduct.inventory <= 0}
              >
                <BsCart3 className="text-lg" />
              </button>
              <ProductBuyNow product={localProduct} quantity={quantity} />
            </div>

            {/* Accordion */}
            <div className="mt-6">
              <details className="mb-2">
                <summary className="cursor-pointer text-lg">RETURN & REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{localProduct.returnPolicy}</p>
              </details>
              <details>
                <summary className="cursor-pointer text-lg">SHIPPING INFO</summary>
                <p className="text-gray-600 mt-2">{localProduct.shippingInfo}</p>
              </details>
            </div>
          </div>
        </div>

        {/* Video Embeds Section */}
        {validVideos.length > 0 && (
          <div className="mt-10 max-w-5xl mx-auto">
            <h2 className="text-2xl font-bold mb-3">Related Videos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {validVideos.map((videoId: string, index: number) => (
                <iframe
                  key={index}
                  className="w-full h-48"
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={`YouTube video player ${index + 1}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </KailashLayout>
  );
}
