import { useShop } from '@/context/ShopContext';
import { useState } from 'react';
import { toast } from 'react-toastify'; // Ensure you have react-toastify installed and configured

export default function SideCart() {
  const { cart, updateQuantity, removeFromCart, isCartOpen, toggleCart, products } = useShop();
  const [isProcessing, setIsProcessing] = useState(false);

  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0 || isProcessing) return; // Prevent processing if cart is empty or already processing

    setIsProcessing(true); // Start loading state

    // Perform inventory check
    const insufficientStock = cart.some((cartItem) => {
      const product = products.find((p) => p.id === cartItem.id);
      return !product || cartItem.quantity > product.inventory;
    });

    if (insufficientStock) {
      toast.error('Some items in your cart are out of stock or exceed available inventory.');
      setIsProcessing(false); // End loading state
      return;
    }

    try {
      const response = await fetch('/api/checkout_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate checkout.');
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe hosted page
    } catch (error) {
      toast.error('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false); // End loading state
    }
  };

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
                <img
                  src={item.images && item.images[0] ? item.images[0] : '/placeholder.png'}
                  alt="Thumbnail"
                  className="w-12 h-12 object-cover"
                />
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
          onClick={handleCheckout}
          className={`mt-4 w-full text-white py-2 rounded ${
            cart.length === 0 || isProcessing
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          disabled={cart.length === 0 || isProcessing}
        >
          {isProcessing ? 'Processing...' : 'Checkout'}
        </button>
      </div>
    </div>
  );
}
