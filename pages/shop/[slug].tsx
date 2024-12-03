import Link from 'next/link';

export default function Item() {
  const products = [
    { id: 1, name: 'Saligram stone', price: 80.00, image: '/dummyproduct.png', description: 'A beautiful spiritual bracelet.' },
    { id: 2, name: 'Rudraksha', price: 110.00, image: '/dummyproduct.png', description: 'A unique spiritual pendant.' },
    { id: 3, name: 'Mercury ball', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
    { id: 4, name: 'Spatik ball', price: 90.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
    { id: 5, name: 'Sri Yantra', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
  ];

  return (
    <div className="px-20 py-10">
      Slug
    </div>
  );
}