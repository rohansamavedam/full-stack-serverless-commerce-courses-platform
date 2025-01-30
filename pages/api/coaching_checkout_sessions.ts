import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-12-18.acacia',
});

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { coaching } = req.body;

    if (!coaching || !coaching.id || !coaching.title || !coaching.price) {
      return res.status(400).json({ error: 'Invalid coaching format or nil coaching' });
    }

    const currency = 'usd';

    try {
      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price_data: {
              currency: currency,
              product_data: {
                name: coaching.title,
                images: coaching.imageUrls ? [coaching.imageUrls[0]] : [], // Ensure images is an array
              },
              unit_amount: Math.round(coaching.price * 100),
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        metadata: {
          coaching: JSON.stringify({
            coachingId: coaching.id,
          }),
        },
        success_url: `${req.headers.origin}/success?sessionId={CHECKOUT_SESSION_ID}&totalAmount=${coaching.price}&currency=${currency}`,
        cancel_url: `${req.headers.origin}/consultation`,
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
