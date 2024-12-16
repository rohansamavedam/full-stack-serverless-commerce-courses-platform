import { useShop } from '@/context/ShopContext';

export default function SideCart() {
  const { cart, updateQuantity, removeFromCart, isCartOpen, toggleCart } = useShop();

  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  return (
    <div
      className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg transform ${
        isCartOpen ? 'translate-x-0' : 'translate-x-full'
      } transition-transform duration-300 z-50 flex flex-col`}
    >
      {/* Close Button */}
      <button
        onClick={toggleCart}
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
      >
        ✕
      </button>

      {/* Cart Header */}
      <div className="p-6 border-b">
        <h2 className="text-lg font-bold">Your Cart</h2>
      </div>

      {/* Cart Items */}
      <div className="p-6 flex-grow flex flex-col gap-4 overflow-y-auto">
        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="flex justify-between items-center border-b pb-4">
              <div className="flex items-center gap-2">
                <img src={item.images && item.images[0] ? item.images[0] : '/placeholder.png'} alt="Thumbnail" className="w-12 h-12 object-cover" />
                <div>
                  <h3 className="text-sm font-bold">{item.name}</h3>
                  <p className="text-sm text-gray-600">${item.price}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                  className="w-12 border border-gray-300 px-1 text-center"
                  min="1"
                />
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="text-red-500 hover:underline text-xs"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Footer */}
      <div className="p-6 border-t">
        <p className="text-lg font-bold">Total: ${totalPrice.toFixed(2)}</p>
        <button
          onClick={toggleCart}
          className="mt-4 w-full bg-gray-700 text-white py-2 rounded hover:bg-gray-600"
        >
          Checkout
        </button>
      </div>
    </div>
  );
}
