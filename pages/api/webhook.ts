import { buffer } from "micro";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-12-18.acacia",
});

export const config = {
  api: {
    bodyParser: false,
  },
};

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const orderApiUrl = "https://j51ll9f4r4.execute-api.us-east-1.amazonaws.com/shivakailash-prod/order";

if (!process.env.STRIPE_SECRET_KEY || !webhookSecret) {
  console.error("Missing required environment variables.");
  throw new Error("Configuration error: Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET.");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  let event;

  try {
    const rawBody = await buffer(req);
    const signature = req.headers["stripe-signature"];

    // Verify the webhook signature
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: "Webhook signature verification failed." });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;

        // Extract required details
        const payload = {
          sessionId: session.id,
          amountSubtotal: session.amount_subtotal,
          amountTotal: session.amount_total,
          currency: session.currency,
          customerDetails: session.customer_details,
          shippingDetails: session.shipping_details,
          paymentStatus: session.payment_status,
          items: JSON.parse(session.metadata.cart || "[]"), // Cart metadata from session
        };

        // Call API Gateway to trigger Lambda
        const response = await fetch(orderApiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          console.error(`Order creation failed: ${await response.text()}`);
          throw new Error("Failed to create order.");
        }

        console.info("Order created successfully.");
        break;
      }

      default:
        console.warn(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error processing webhook event:", error.message);
    res.status(500).json({ error: "Internal Server Error." });
  }
}
