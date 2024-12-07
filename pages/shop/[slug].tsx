import { useShop } from '@/context/ShopContext';
import { useRouter } from 'next/router';


export default function Item() {
  const router = useRouter();
  const id = router.query.slug;
  const { products } = useShop();

  const product = products.find((product) => product.id.toString() === id);

  if (!product) {
    return <p>Product not found. Make sure to visit the shop first to load products.</p>;
  }

  return (
    <div className="px-20 py-10">
      <div className="p-10">
      <h1 className="text-3xl font-bold mb-6">{product.name}</h1>
      <div className="flex flex-col md:flex-row gap-6">
        <img src={product.image} alt={product.name} className="w-full md:w-1/2 rounded-md" />
        <div>
          <p className="text-lg text-gray-600 mb-4">{product.description}</p>
          <p className="text-2xl font-semibold mb-4">${product.price}</p>
          <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Buy Now
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}