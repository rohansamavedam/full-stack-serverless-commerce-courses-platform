import Image from 'next/image';
import type { ReactNode } from 'react';

const KailashLayout = ({
  children,
  isOpacityEnabled,
}: {
  children: ReactNode;
  isOpacityEnabled: boolean;
}) => {
  return (
    <div className="flex flex-1 flex-col">
      <div
        className="kailash-background pointer-events-none inset-x-0 top-0 -z-20"
        data-shaded={isOpacityEnabled}
      >
        <div className="kailash-background-image relative">
          <Image
            src="/kailash.jpeg"
            alt="Mount Kailash"
            fill
            className="object-cover"
            sizes="100vw"
            preload
          />
          {isOpacityEnabled && (
            <div className="absolute inset-0 bg-white/45" />
          )}
        </div>
      </div>
      <div className="relative z-10 flex flex-1 flex-col">
        {children}
      </div>
    </div>
  );
};

export default KailashLayout;
