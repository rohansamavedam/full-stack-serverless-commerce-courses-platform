import Link from 'next/link';
import { useShop } from '@/context/shopContext';
import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';
import VideoBuyNow from '@/components/videobuynow';
import Image from 'next/image';

// Function to generate slug from video title
const generateSlug = (title) => title.toLowerCase().replace(/\s+/g, '-');

export default function ExclusiveVideos() {
  const { videos } = useShop();
  const [isLoading, setIsLoading] = useState(false);
  const [sortedVideos, setSortedVideos] = useState([]);

  useEffect(() => {
    if (videos.length) {
      setSortedVideos([...videos].sort((a, b) => b.cost - a.cost)); // Sort by cost descending
      setIsLoading(false);
    }
  }, [videos]);

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 85.02px)' }}>
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : sortedVideos.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">No videos to list.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedVideos.map((video) => (
                <Link href={`/exclusive-videos/${generateSlug(video.title)}`} key={video.id}>
                  <div className="p-4 cursor-pointer relative">
                    <div className="relative">
                      <Image
                        src={video.thumbnailUrls && video.thumbnailUrls[0] ? video.thumbnailUrls[0] : '/placeholder.png'}
                        alt={video.title}
                        layout="responsive"
                        width={200}
                        height={112}
                        className="object-cover"
                      />
                      {/* Overlay for video duration */}
                      <div className="absolute bottom-2 right-2 bg-black text-white text-xs font-semibold px-2 py-1 rounded opacity-80">
                        {video.duration}
                      </div>
                    </div>
                    <h2 className="text-lg font-bold mt-3">{video.title}</h2>
                    <p className="text-lg">${video.cost}.00</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
