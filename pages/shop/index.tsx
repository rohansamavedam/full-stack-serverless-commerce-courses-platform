import Link from 'next/link';

export default function Shop() {
  const products = [
    { id: 1, name: 'Saligram stone', price: 80.00, image: '/dummyproduct.png', description: 'A beautiful spiritual bracelet.' },
    { id: 2, name: 'Rudraksha', price: 110.00, image: '/dummyproduct.png', description: 'A unique spiritual pendant.' },
    { id: 3, name: 'Mercury ball', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
    { id: 4, name: 'Spatik ball', price: 90.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
    { id: 5, name: 'Sri Yantra', price: 80.00, image: '/dummyproduct.png', description: 'A set of meditation beads.' },
  ];

  return (
    <div className="px-20 py-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link href={`/shop/${product.id}`} key={product.id}>
            <div className="p-4 cursor-pointer">
              <img src={product.image} alt={product.name} className="h-50 w-50 object-cover mb-6" />
              <h2 className="text-sm font-bold">{product.name}</h2>
              <p className="text-sm">${product.price}.00</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}