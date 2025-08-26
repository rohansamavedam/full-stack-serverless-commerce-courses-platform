// pages/exclusive-videos/[slug].tsx
import Head from 'next/head';
import KailashLayout from '@/components/kailashlayout';
import VideoBuyNow from '@/components/videobuynow';
import CountdownTimer from '@/components/countdowntimer';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import type { GetServerSideProps } from 'next';

type SSR = {
  title: string;
  description: string;
  url: string;
  image: string;
};

/* ---------- helpers for typed, lint-safe response parsing ---------- */
type VideoSSR = { title?: string; description?: string; image?: string };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null;

const firstString = (...vals: unknown[]): string | undefined =>
  vals.find((v): v is string => typeof v === 'string');

async function readVideoFromResponse(res: Response): Promise<VideoSSR | null> {
  const text = await res.text();

  // Try parse outer JSON (proxy or non-proxy)
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }

  // Non-proxy shape: { statusCode, body: "…json…" }
  let payload: unknown = parsed;
  if (isRecord(parsed) && typeof parsed.body === 'string') {
    try {
      payload = JSON.parse(parsed.body) as unknown;
    } catch {
      payload = null;
    }
  }

  if (!isRecord(payload)) return null;

  const title = typeof payload.title === 'string' ? payload.title : undefined;
  const description =
    typeof payload.description === 'string' ? payload.description : undefined;
  const image = firstString(payload.thumbnail, payload.image, payload.imageUrl);

  return { title, description, image };
}
/* ------------------------------------------------------------------- */

export const getServerSideProps: GetServerSideProps<{ ssrOg: SSR }> = async (ctx) => {
  const { slug } = ctx.params as { slug: string };

  const site = 'https://shivakailash.com';
  const apiBase =
    process.env.SHIVA_KAILASH_API_PATH || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH;
  const apiKey =
    process.env.SHIVA_KAILASH_API_KEY || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY;

  // sensible defaults so we never 404 the page due to SEO API issues
  let title = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  let description = 'Exclusive video on Shiva Kailash Shambho.';
  let image = `${site}/images/shop/default-share.jpg`;

  if (apiBase) {
    const endpoint = `${apiBase.replace(/\/+$/, '')}/video?slug=${encodeURIComponent(slug)}`;
    try {
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: apiKey ? { 'x-api-key': apiKey } : undefined,
      });

      const data = await readVideoFromResponse(res);
      if (data) {
        if (data.title) title = data.title;
        if (data.description) description = data.description.slice(0, 160);
        if (data.image && /^https?:\/\//i.test(data.image)) image = data.image;
      }
    } catch (e) {
      // keep defaults; log for server debugging
      console.error('SSR video fetch error:', e);
    }
  } else {
    console.warn('SSR: SHIVA_KAILASH_API_PATH not set');
  }

  return {
    props: {
      ssrOg: {
        title: `${title} | Shiva Kailash Shambho`,
        description,
        url: `${site}/exclusive-videos/${encodeURIComponent(slug)}`,
        image,
      },
    },
  };
};

export default function Video({ ssrOg }: { ssrOg: SSR }) {
  const router = useRouter();
  const slug = router.query.slug as string | undefined;
  const { videos } = useShop();

  // Match your existing slug rule (spaces -> dashes, keep punctuation like &)
  const video = videos.find(
    (v) => v.title.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [selectedThumbnail, setSelectedThumbnail] = useState<string | undefined>(
    video?.thumbnailUrls?.[0]
  );

  useEffect(() => {
    if (!video) return;
    if (video.endDate) {
      const endDate = new Date(video.endDate);
      if (endDate <= new Date()) {
        router.push('/exclusive-videos');
      }
    }
  }, [video, router]);

  const handleTimerEnd = () => {
    router.push('/exclusive-videos');
  };

  const handleThumbnailClick = (thumbnail: string) => {
    setSelectedThumbnail(thumbnail);
  };

  if (!video) {
    // still serve correct OG/Twitter tags via ssrOg
    return (
      <KailashLayout isOpacityEnabled={true}>
        <Head>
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
        <div className="px-20 py-10">Video not found.</div>
      </KailashLayout>
    );
  }

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Server-rendered SEO so scrapers pick the correct image */}
      <Head>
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

      <div className="px-20 py-10">
        <div className="mb-6 text-sm">
          <span
            className="cursor-pointer hover:underline"
            onClick={() => router.push('/exclusive-videos')}
          >
            Exclusive Videos
          </span>{' '}
          / <span>{video.title}</span>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-2 max-w-5xl mx-auto">
          {/* Left Column - Thumbnails and Details */}
          <div className="flex flex-col w-full lg:w-2/4 relative">
            <div className="relative inline-block">
              <Image
                src={selectedThumbnail || video.thumbnailUrls[0]}
                alt={video.title}
                className="mb-4 max-w-md w-full object-cover relative"
                layout="responsive"
                width={640}
                height={360}
              />
              <div className="absolute bottom-6 left-2 bg-black text-white text-xs font-semibold px-2 py-1 rounded opacity-80 pointer-events-none">
                <p>{video.duration}</p>
              </div>
            </div>

            <div className="flex gap-4 mt-4">
              {video.thumbnailUrls.map((thumbnail: string, index: number) => (
                <Image
                  key={index}
                  src={thumbnail}
                  alt={`Thumbnail ${index + 1}`}
                  className={`w-14 h-14 object-cover cursor-pointer border ${
                    selectedThumbnail === thumbnail ? 'border-blue-500' : 'border-gray-300'
                  }`}
                  width={56}
                  height={56}
                  onClick={() => handleThumbnailClick(thumbnail)}
                />
              ))}
            </div>
          </div>

          {/* Right Column - Video Details */}
          <div className="flex flex-col w-full lg:w-1/3 gap-4 lg:ml-4">
            <h1 className="text-2xl font-bold">{video.title}</h1>
            <p className="text-2xl font-semibold">${video.cost}.00</p>

            <div className="mt-4">
              <p>{video.description}</p>
            </div>
            <div className="w-full">
              {video.endDate && new Date(video.endDate) > new Date() && (
                <div className="text-red-500 text-sm font-bold">
                  <CountdownTimer endDate={video.endDate} onTimerEnd={handleTimerEnd} shortForm={false} />
                </div>
              )}
              <VideoBuyNow video={video} />
            </div>

            <div>
              <details className="mt-8">
                <summary className="cursor-pointer text-lg">REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{video.refundPolicy}</p>
              </details>
              <details className="mt-2">
                <summary className="cursor-pointer text-lg">HOW TO SEE VIDEO</summary>
                <p className="text-gray-600 mt-2">
                  After completing your purchase, you will receive an email containing a
                  private link to access the video. Use this link to watch your exclusive content.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </KailashLayout>
  );
}
