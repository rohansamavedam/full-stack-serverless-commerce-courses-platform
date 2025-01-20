import Link from 'next/link';
import { useShop } from '@/context/shopContext';
import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';

// Function to generate slug from video title
const generateSlug = (title) => title.toLowerCase().replace(/\s+/g, '-');

export default function ExclusiveVideos() {
  const { videos } = useShop();
  const [isLoading, setIsLoading] = useState(true);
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
                  <div className="p-4 cursor-pointer">
                    <img
                      src={video.thumbnailUrls && video.thumbnailUrls[0] ? video.thumbnailUrls[0] : '/placeholder.png'} // Safely access the first thumbnail
                      alt={video.title}
                      className="h-50 w-50 object-cover mb-6"
                    />
                    <h2 className="text-lg font-bold">{video.title}</h2>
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
