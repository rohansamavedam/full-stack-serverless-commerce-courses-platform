import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-12-18.acacia',
});

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { course } = req.body;

    if (!course || !course.id || !course.title || !course.price) {
      return res.status(400).json({ error: 'Invalid course format or nil course' });
    }

    const currency = 'usd';

    try {
      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price_data: {
              currency: currency,
              product_data: {
                name: course.title,
                images: course.productImage ? [course.productImage] : [], // Ensure images is an array
              },
              unit_amount: Math.round(course.price * 100),
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        metadata: {
          course: JSON.stringify({
            courseId: course.id,
          }),
        },
        success_url: `${req.headers.origin}/success?sessionId={CHECKOUT_SESSION_ID}&totalAmount=${course.price}&currency=${currency}`,
        cancel_url: `${req.headers.origin}/courses`,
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
