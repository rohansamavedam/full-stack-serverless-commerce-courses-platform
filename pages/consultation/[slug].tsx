import KailashLayout from '@/components/kailashlayout';
import CoachingBuyNow from '@/components/coachingbuynow';
import { useShop } from '@/context/shopContext';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { useState } from 'react';

export default function Coaching() {
  const router = useRouter();
  const slug = router.query.slug;
  const { coachings } = useShop();

  // Find coaching session by title (convert title to slug to match)
  const coaching = coachings.find(
    (coaching) => coaching.title.toLowerCase().replace(/\s+/g, '-') === slug
  );

  const [selectedImage, setSelectedImage] = useState(coaching?.images[0]); // Default to first image

  if (!coaching) {
    return <p>Coaching session not found.</p>;
  }

  const handleImageClick = (image) => {
    setSelectedImage(image); // Update the main image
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
            {/* Main Image */}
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
            {/* Coaching Title */}
            <h1 className="text-2xl font-bold">{coaching.title}</h1>

            {/* Price */}
            <p className="text-2xl font-semibold">${coaching.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>

            {/* Description */}
            <div className="mt-4">
              <p>{coaching.description}</p>
            </div>

            {/* Buy Now Button */}
            <div className="w-full">
              <CoachingBuyNow coaching={coaching} />
            </div>

            {/* Accordion */}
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
