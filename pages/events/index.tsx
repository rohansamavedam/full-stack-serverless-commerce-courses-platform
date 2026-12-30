import Link from 'next/link';
import { useState, useEffect } from 'react';
import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';

const sampleEvents = [
  {
    id: "1",
    title: "Mount Kailash - Summer 2026",
    image:
      "https://shivakailash-product-images.s3.us-east-1.amazonaws.com/uploads/kailash-sized.jpg",
    path: "mountkailash"
  },
];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setEvents(sampleEvents);
    setIsLoading(false);
  }, []);

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-1 flex-col">
        <div className="flex-grow px-20 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <p>Loading...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-lg text-gray-500">No events available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {events.map((event) => (
                <Link href={`/events/${event.path}`} key={event.id}>
                  <div className="relative p-4 cursor-pointer">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-50 w-50 object-cover mb-6"
                    />
                    <h2 className="text-lg font-bold">{event.title}</h2>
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
