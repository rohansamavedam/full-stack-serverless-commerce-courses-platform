import Link from 'next/link';
import { useShop } from '@/context/shopContext';
import { useState, useEffect } from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';
import { useBanner } from '@/context/bannerContext';

// Function to generate slug from coaching title
const generateSlug = (title) => title.toLowerCase().replace(/\s+/g, '-');

export default function Coaching() {
  const { coachings } = useShop();
  const [isLoading, setIsLoading] = useState(true);
  const [sortedCoachings, setSortedCoachings] = useState([]);
  const { isBannerVisible } = useBanner();
  const headerOffset = isBannerVisible ? "141.02px" : "85.02px";

  useEffect(() => {
    if (coachings.length) {
      // Define the manual item for "Speak with Shiva"
      // const manualItem = {
      //   id: "speak-with-shiva",
      //   title: "Speak with Shiva",
      //   price: 0,
      //   images: ['https://shivakailash-coaching-images.s3.amazonaws.com/uploads/819e3a77-8885-4039-af6a-93fa67ef5811-image-1.jpg'], // Replace with your desired image path
      //   description: "Schedule a spiritual consultation with Shiva Kailash Shambho.",
      //   refundPolicy: "No refunds."
      // };
      
      // Combine existing coachings with the manual item
      const allCoachings = [...coachings];
      // Sort by price descending (manual item with price 0 will appear at the end if others are more expensive)
      const sorted = allCoachings.sort((a, b) => b.price - a.price);
      setSortedCoachings(sorted);
      setIsLoading(false);
    }
  }, [coachings]);

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: `calc(100vh - ${headerOffset})` }}>
        {/* Main Content */}
        <div className="flex-grow px-20 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner />
            </div>
          ) : sortedCoachings.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">No coaching sessions available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedCoachings.map((coaching) => (
                <Link href={`/consultation/${generateSlug(coaching.title)}`} key={coaching.id}>
                  <div className="relative p-4 cursor-pointer">
                    {/* Scarcity Flag code */}
                    {/* <div className="absolute top-0 left-0 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-br-lg">
                      AVAILABLE NOW
                    </div> */}
                    <img
                      src={coaching.images && coaching.images[0] ? coaching.images[0] : '/placeholder.png'} 
                      alt={coaching.title}
                      className="h-50 w-50 object-cover mb-6"
                    />
                    <h2 className="text-lg font-bold">{coaching.title}</h2>
                    <p className="text-lg">${coaching.price.toLocaleString()}</p>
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
