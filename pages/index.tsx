import Image from 'next/image';

export default function Home() {
  return (
    <div style={{ textAlign: 'center' }}>
      <Image
        src="/kailash.jpeg"
        alt="Kailash Mountain"
        layout="fill"
        objectFit="cover"
        priority // Optimized loading
      />
    </div>
  );
}
