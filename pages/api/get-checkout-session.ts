import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2025-02-24.acacia",
});

export default async function handler(req, res) {
  const { sessionId } = req.query;

  if (!sessionId || Array.isArray(sessionId)) {
    return res.status(400).json({ error: "Missing sessionId" });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    return res.status(200).json({
      email: session.customer_details?.email || null,
    });

  } catch (err) {
    console.error("Error retrieving session:", err);
    return res.status(500).json({ error: "Unable to retrieve session" });
  }
}
