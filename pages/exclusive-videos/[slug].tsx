import KailashLayout from '@/components/kailashlayout';
import VideoBuyNow from '@/components/videobuynow';
import CountdownTimer from '@/components/countdowntimer'; // Assuming your CountdownTimer component
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { useState, useEffect } from 'react';

export default function Video() {
  const router = useRouter();
  const slug = router.query.slug;
  const { videos } = useShop();

  // Find video by title (convert title to slug to match)
  const video = videos.find(
    (video) => video.title.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [selectedThumbnail, setSelectedThumbnail] = useState(video?.thumbnailUrls[0]); // Default to first thumbnail

  useEffect(() => {
    if (!video) return;

    if (video.endDate) {
      const endDate = new Date(video.endDate);

      // Redirect if the video has expired
      if (endDate <= new Date()) {
        router.push('/exclusive-videos');
      }
    }
  }, [video, router]);

  const handleTimerEnd = () => {
    router.push('/exclusive-videos'); // Redirect when the timer ends
  };

  if (!video) {
    return <p>Video not found.</p>;
  }

  const handleThumbnailClick = (thumbnail) => {
    setSelectedThumbnail(thumbnail); // Update the main thumbnail
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="px-20 py-10">
        <div className="mb-6 text-sm">
          <span className="cursor-pointer hover:underline" onClick={() => router.push('/exclusive-videos')}>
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
                src={selectedThumbnail}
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
              {video.thumbnailUrls.map((thumbnail, index) => (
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
            {/* Video Title */}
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
