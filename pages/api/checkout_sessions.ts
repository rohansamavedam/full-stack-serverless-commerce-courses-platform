import Stripe from 'stripe';
import {
  ALLOWED_SHIPPING_COUNTRIES,
  getRudrakshaMalaShippingFeeCents,
  isAllowedShippingCountry,
  isRudrakshaMalaProduct,
} from '@/config/shipping';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-02-24.acacia',
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const { cart, shippingCountry } = req.body;

  // Validate cart input
  if (
    !Array.isArray(cart) ||
    cart.length === 0 ||
    cart.some((item) => !item.name || !item.price || !item.quantity || !item.images)
  ) {
    return res.status(400).json({ error: 'Invalid cart format or empty cart' });
  }

  const cartHasRudrakshaMala = cart.some(isRudrakshaMalaProduct);

  if (cartHasRudrakshaMala && !isAllowedShippingCountry(shippingCountry)) {
    return res.status(400).json({ error: 'Select a valid shipping country' });
  }

  const malaShippingFeeCents = cartHasRudrakshaMala
    ? getRudrakshaMalaShippingFeeCents(shippingCountry)
    : 0;
  const subtotalAmount = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const totalAmount = subtotalAmount + malaShippingFeeCents / 100;
  const currency = 'usd';

  const allowedCountries: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] =
    cartHasRudrakshaMala
      ? [shippingCountry]
      : [...ALLOWED_SHIPPING_COUNTRIES];

  try {
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      line_items: cart.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: item.images, // HTTPS URLs
          },
          unit_amount: Math.round(item.price * 100), // cents
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      shipping_address_collection: {
        // Lock Maala checkout to the country used to calculate its shipping fee.
        allowed_countries: allowedCountries,
      },

      ...(cartHasRudrakshaMala
        ? {
            shipping_options: [
              {
                shipping_rate_data: {
                  display_name:
                    malaShippingFeeCents === 0
                      ? 'Free shipping'
                      : 'International flat-rate shipping',
                  type: 'fixed_amount' as const,
                  fixed_amount: {
                    amount: malaShippingFeeCents,
                    currency,
                  },
                },
              },
            ],
          }
        : {}),

      phone_number_collection: { enabled: true },

      metadata: {
        cart: JSON.stringify(
          cart.map((item) => ({
            productId: item.id,
            productName: item.name,
            quantity: item.quantity,
          }))
        ),
        ...(cartHasRudrakshaMala ? { shippingCountry } : {}),
      },

      success_url: `${req.headers.origin}/success?sessionId={CHECKOUT_SESSION_ID}&totalAmount=${totalAmount}&currency=${currency}`,
      cancel_url: `${req.headers.origin}/shop`,
    };

    const session = await stripe.checkout.sessions.create(sessionParams);
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Error creating Stripe session:', err);
    return res.status(err.statusCode || 500).json({ error: err.message });
  }
}
