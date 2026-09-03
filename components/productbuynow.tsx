import { useState } from 'react';
import { toast } from 'react-toastify';
import {
  ALLOWED_SHIPPING_COUNTRIES,
  FREE_RUDRAKSHA_MALA_SHIPPING_COUNTRIES,
  isRudrakshaMalaProduct,
} from '@/config/shipping';

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

const countryOption = (country: string) => ({
  code: country,
  name: regionNames.of(country) || country,
});

const freeShippingCountries = FREE_RUDRAKSHA_MALA_SHIPPING_COUNTRIES.map(
  countryOption
);

const internationalShippingCountries = ALLOWED_SHIPPING_COUNTRIES.filter(
  (country) =>
    !(FREE_RUDRAKSHA_MALA_SHIPPING_COUNTRIES as readonly string[]).includes(
      country
    )
)
  .map(countryOption)
  .sort((a, b) => a.name.localeCompare(b.name));

export default function ProductBuyNow({ product, quantity }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingCountry, setShippingCountry] = useState('');
  const isRudrakshaMala = isRudrakshaMalaProduct(product);

  const handleBuyNow = async () => {
    if (isProcessing) return;

    if (isRudrakshaMala && !shippingCountry) {
      toast.error('Select a shipping country before checkout.');
      return;
    }

    setIsProcessing(true);

    try {
      // Inventory check
      if (quantity > product.inventory) {
        toast.error('The selected quantity exceeds available inventory.');
        setIsProcessing(false);
        return;
      }

      // Determine if on sale
      const isOnSale =
        product.salePrice != null &&
        product.saleEndDate != null &&
        new Date(product.saleEndDate) > new Date();

      // Use salePrice if still on sale
      const priceToCharge = isOnSale ? product.salePrice : product.price;

      const itemBeingBought = {
        id: product.id,
        name: product.name,
        price: priceToCharge,
        quantity: quantity,
        images: product.images,
      };

      const cart = [itemBeingBought];

      const response = await fetch('/api/checkout_sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart,
          ...(isRudrakshaMala ? { shippingCountry } : {}),
        }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.error || 'Failed to initiate checkout.');
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe hosted page
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Checkout failed. Please try again.'
      );
    } finally {
      setIsProcessing(false); // End loading state
    }
  };

  return (
    <div className="w-full space-y-3">
      {isRudrakshaMala && (
        <div className="w-3/4 space-y-1.5">
          <label htmlFor="shipping-country" className="block text-sm font-medium text-gray-700">
            Shipping country
          </label>
          <select
            id="shipping-country"
            value={shippingCountry}
            onChange={(event) => setShippingCountry(event.target.value)}
            className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm"
            aria-describedby="rudraksha-shipping-note"
          >
            <option value="">Select destination country</option>
            <optgroup label="Free shipping">
              {freeShippingCountries.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </optgroup>
            <optgroup label="$20 flat-rate shipping">
              {internationalShippingCountries.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </optgroup>
          </select>
          <p id="rudraksha-shipping-note" className="text-xs text-gray-600">
            Free shipping to the United States and Canada. All other countries: $20.
          </p>
        </div>
      )}

      <button
        onClick={handleBuyNow}
        className={`w-3/4 py-2 rounded text-white ${
          product.inventory <= 0 || isProcessing
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-gray-700 hover:bg-gray-600'
        }`}
        disabled={product.inventory <= 0 || isProcessing}
      >
        {isProcessing ? 'Processing...' : 'Buy Now'}
      </button>
    </div>
  );
}
