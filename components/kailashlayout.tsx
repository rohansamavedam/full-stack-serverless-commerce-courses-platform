import Image from 'next/image';

const KailashLayout = ({ children, isOpacityEnabled }) => {
  return (
    <div>
      {/* Background Image */}
      <div className="fixed inset-0 -z-20">
        <Image
          src="/kailash.jpeg" // Replace with your image path
          alt="Mount Kailash"
          layout="fill"
          objectFit="cover"
          quality={100}
          priority
        />
      </div>
      {/* Semi-Transparent Overlay */}
      {isOpacityEnabled && (
        <div className="fixed inset-0 bg-white bg-opacity-45 -z-10"></div>
      )}
      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default KailashLayout;
