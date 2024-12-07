import Link from 'next/link';
import { useShop } from '@/context/ShopContext';

export default function Shop() {
  const { products } = useShop();

  if (!products.length) return <p>Loading...</p>;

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