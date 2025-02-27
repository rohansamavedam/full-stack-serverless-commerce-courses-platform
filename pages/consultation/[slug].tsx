import KailashLayout from '@/components/kailashlayout';
import CoachingBuyNow from '@/components/coachingbuynow';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import Cal, { getCalApi } from "@calcom/embed-react";

// Component to handle "Speak with Shiva" scheduling
function SpeakWithShiva() {
  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ "namespace": "spiritual-consultation" });
      cal("ui", { "hideEventTypeDetails": false, "layout": "month_view" });
    })();
  }, []);

  return (
    <div className="px-0 md:px-20 py-10" style={{ width: "100%", height: "100%", overflow: "scroll" }}>
      <Cal 
        namespace="spiritual-consultation"
        calLink="shiva-kailash-shambho/spiritual-consultation"
        style={{ width: "100%", height: "100%", overflow: "scroll" }}
        config={{ "layout": "month_view" }}
      />
    </div>
  );
}

export default function Coaching() {
  const router = useRouter();
  const slug = router.query.slug;
  const { coachings } = useShop();

  // Check if the slug is for "Speak with Shiva"
  if (slug === "speak-with-shiva") {
    return (
      <KailashLayout isOpacityEnabled={true}>
        <div className="mt-10 mb-3 text-sm px-4 md:px-20">
          <span className="cursor-pointer hover:underline" onClick={() => router.push('/consultation')}>
            Coaching
          </span>{' '}
          / <span>Speak with Shiva</span>
        </div>
        <SpeakWithShiva />
      </KailashLayout>
    );
  }

  // Find coaching session by title (convert title to slug to match)
  const coaching = coachings.find(
    (coaching) => coaching.title.toLowerCase().replace(/\s+/g, '-') === slug
  );

  if (!coaching) {
    return <p>Coaching session not found.</p>;
  }

  const [selectedImage, setSelectedImage] = useState(coaching?.images[0]); // Default to first image

  const handleImageClick = (image) => {
    setSelectedImage(image);
  };

  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="px-20 py-10">
        <div className="mb-6 text-sm">
          <span className="cursor-pointer hover:underline" onClick={() => router.push('/consultation')}>
            Coaching
          </span>{' '}
          / <span>{coaching.title}</span>
        </div>
        {/* Main Content */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-2 max-w-5xl mx-auto">
          {/* Left Column - Images */}
          <div className="flex flex-col w-full lg:w-2/4 relative">
            <div className="relative inline-block">
              <Image
                src={selectedImage}
                alt={coaching.title}
                className="mb-4 max-w-md w-full object-cover relative"
                layout="responsive"
                width={640}
                height={360}
              />
            </div>
            {/* Image Selector */}
            <div className="flex gap-4 mt-4">
              {coaching.images.map((image, index) => (
                <Image
                  key={index}
                  src={image}
                  alt={`Image ${index + 1}`}
                  className={`w-14 h-14 object-cover cursor-pointer border ${
                    selectedImage === image ? 'border-blue-500' : 'border-gray-300'
                  }`}
                  width={56}
                  height={56}
                  onClick={() => handleImageClick(image)}
                />
              ))}
            </div>
          </div>
          {/* Right Column - Coaching Details */}
          <div className="flex flex-col w-full lg:w-1/3 gap-4 lg:ml-4">
            <h1 className="text-2xl font-bold">{coaching.title}</h1>
            <p className="text-2xl font-semibold">${coaching.price.toLocaleString()}</p>
            <div className="mt-4">
              <p>{coaching.description}</p>
            </div>
            <div className="w-full">
              <CoachingBuyNow coaching={coaching} />
            </div>
            <div>
              <details className="mt-8">
                <summary className="cursor-pointer text-lg">REFUND POLICY</summary>
                <p className="text-gray-600 mt-2">{coaching.refundPolicy}</p>
              </details>
              <details className="mt-2">
                <summary className="cursor-pointer text-lg">INSTRUCTIONS</summary>
                <p className="text-gray-600 mt-2">
                  Upon completing your purchase, you will receive an email from Shiva Kailash Shambho with further details and next steps.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>
    </KailashLayout>
  );
}
