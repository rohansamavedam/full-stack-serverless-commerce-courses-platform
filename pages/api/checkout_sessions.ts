const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { cart } = req.body;

    // Validate cart input
    if (!Array.isArray(cart) || cart.length === 0 || cart.some(item => !item.name || !item.price || !item.quantity || !item.images)) {
      return res.status(400).json({ error: 'Invalid cart format or empty cart' });
    }

    try {
      const session = await stripe.checkout.sessions.create({
        line_items: cart.map((item) => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.name,
              images: item.images, // Ensure URLs are HTTPS
            },
            unit_amount: Math.round(item.price * 100), // Amount in cents
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        shipping_address_collection: {
          allowed_countries: [], // List the countries you ship to
        },
        success_url: `${req.headers.origin}?success`,
        cancel_url: `${req.headers.origin}?cancel`,
      });

      res.status(200).json({ url: session.url });
    } catch (err) {
      console.error('Error creating Stripe session:', err);
      res.status(err.statusCode || 500).json({ error: err.message });
    }
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
  }
}
