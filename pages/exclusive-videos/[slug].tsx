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

export const getServerSideProps: GetServerSideProps<{ ssrOg: SSR }> = async (ctx) => {
  const { slug } = ctx.params as { slug: string };

  const site = 'https://shivakailash.com';
  // Prefer server-only envs; fall back to NEXT_PUBLIC if that’s what you have today.
  const apiBase =
    process.env.SHIVA_KAILASH_API_PATH || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_PATH;
  const apiKey =
    process.env.SHIVA_KAILASH_API_KEY || process.env.NEXT_PUBLIC_SHIVA_KAILASH_API_KEY;

  let title = slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  let description = 'Exclusive video on Shiva Kailash Shambho.';
  let image = `${site}/images/shop/default-share.jpg`;

  if (apiBase) {
    const endpoint = `${apiBase.replace(/\/+$/, '')}/video?slug=${encodeURIComponent(slug)}`;
    try {
      const res = await fetch(endpoint, {
        method: 'GET',
        headers: apiKey ? { 'x-api-key': apiKey } : undefined,
      });

      // Parse both proxy and non-proxy shapes
      const text = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
      if (data && typeof data.body === 'string') {
        try {
          data = JSON.parse(data.body);
        } catch {
          // leave as is
        }
      }
      // Our Lambda returns { title, description, thumbnail }
      if (data && typeof data === 'object') {
        if (typeof data.title === 'string') title = data.title;
        if (typeof data.description === 'string' && data.description) {
          description = data.description.slice(0, 160);
        }
        const thumb = data.thumbnail || data.image || data.imageUrl;
        if (thumb && /^https?:\/\//i.test(thumb)) image = thumb;
      }
    } catch (e) {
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

  // Find video by title (spaces -> dashes), keep your existing rule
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
    // Still return correct server-rendered OG tags so shares look good
    return (
      <KailashLayout isOpacityEnabled={true}>
        <Head>
          <title>{ssrOg.title}</title>
          <meta name="description" content={ssrOg.description} />
          <link rel="canonical" href={ssrOg.url} />
          <meta property="og:type" content="video.other" />
          <meta property="og:title" content={ssrOg.title} />
          <meta property="og:description" content={ssrOg.description} />
          <meta property="og:url" content={ssrOg.url} />
          <meta property="og:image" content={ssrOg.image} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={ssrOg.title} />
          <meta name="twitter:description" content={ssrOg.description} />
          <meta name="twitter:image" content={ssrOg.image} />
        </Head>
        <div className="px-20 py-10">Video not found.</div>
      </KailashLayout>
    );
  }

  return (
    <KailashLayout isOpacityEnabled={true}>
      {/* Server-rendered SEO (Discord/Slack will read these) */}
      <Head>
        <title>{ssrOg.title}</title>
        <meta name="description" content={ssrOg.description} />
        <link rel="canonical" href={ssrOg.url} />
        <meta property="og:type" content="video.other" />
        <meta property="og:title" content={ssrOg.title} />
        <meta property="og:description" content={ssrOg.description} />
        <meta property="og:url" content={ssrOg.url} />
        <meta property="og:image" content={ssrOg.image} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={ssrOg.title} />
        <meta name="twitter:description" content={ssrOg.description} />
        <meta name="twitter:image" content={ssrOg.image} />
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
            {/* Main Thumbnail */}
            <div className="relative inline-block">
              <Image
                src={selectedThumbnail || video.thumbnailUrls[0]}
                alt={video.title}
                className="mb-4 max-w-md w-full object-cover relative"
                layout="responsive"
                width={640}
                height={360}
              />
              {/* Overlay for video duration */}
              <div className="absolute bottom-6 left-2 bg-black text-white text-xs font-semibold px-2 py-1 rounded opacity-80 pointer-events-none">
                <p>{video.duration}</p>
              </div>
            </div>

            {/* Thumbnail Selector */}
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

            {/* Cost */}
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

            {/* Accordion */}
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
