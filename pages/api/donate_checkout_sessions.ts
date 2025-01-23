import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-12-18.acacia',
});

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { donate } = req.body;

    // Validate donate object and amount
    if (!donate || isNaN(donate.amount) || donate.amount <= 0) {
      return res.status(400).json({ error: 'Invalid donation amount.' });
    }

    const currency = 'usd'; 

    try {
      const session = await stripe.checkout.sessions.create({
        line_items: [
          {
            price_data: {
              currency,
              product_data: {
                name: "Donation",
              },
              unit_amount: Math.round(donate.amount * 100),
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        metadata: {
          donate: JSON.stringify({
            amount: donate.amount,
            note: donate.note
          })
        },
        success_url: `${req.headers.origin}/donate-success?sessionId={CHECKOUT_SESSION_ID}&totalAmount=${donate.amount}&currency=${currency}`,
        cancel_url: `${req.headers.origin}/donate`,
      });

      res.status(200).json({ url: session.url });
    } catch (err) {
      console.error('Error creating Stripe session:', {
        error: err.message,
        donate,
      });
      res.status(err.statusCode || 500).json({ error: err.message });
    }
  } else {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method Not Allowed' });
  }
}
