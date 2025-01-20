import KailashLayout from '@/components/kailashlayout';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function Video() {
  const router = useRouter();
  const slug = router.query.slug;
  const { videos } = useShop();

  // Find video by title (convert title to slug to match)
  const video = videos.find(
    (video) => video.title.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [selectedThumbnail, setSelectedThumbnail] = useState(video?.thumbnailUrls[0]); // Default to first thumbnail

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
          <div className="flex flex-col w-full lg:w-2/4">
            {/* Main Thumbnail */}
            <img
              src={selectedThumbnail}
              alt={video.title}
              className="mb-4 max-w-md"
            />

            {/* Thumbnail Selector */}
            <div className="flex gap-4">
              {video.thumbnailUrls.map((thumbnail, index) => (
                <img
                  key={index}
                  src={thumbnail}
                  alt={`Thumbnail ${index + 1}`}
                  className={`w-14 h-14 object-cover cursor-pointer border ${
                    selectedThumbnail === thumbnail ? 'border-blue-500' : 'border-gray-300'
                  }`}
                  onClick={() => handleThumbnailClick(thumbnail)}
                />
              ))}
            </div>

            {/* Video Description */}
            <div className="mt-4">
              <p>{video.description}</p>
            </div>
          </div>

          {/* Right Column - Video Details */}
          <div className="flex flex-col w-full lg:w-1/3 gap-3 lg:ml-4">
            {/* Video Title */}
            <h1 className="text-2xl font-bold">{video.title}</h1>

            {/* Cost */}
            <p className="text-2xl font-semibold">${video.cost}.00</p>

            {/* Accordion */}
            <div className="mt-6">
              <details className="mb-2">
                <summary className="cursor-pointer text-lg">REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{video.refundPolicy}</p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </KailashLayout>
  );
}
