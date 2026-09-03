import { buffer } from "micro";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-02-24.acacia",
});

export const config = {
  api: {
    bodyParser: false,
  },
};

// Environment variable validation
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const orderApiUrl = `${process.env.SHIVA_KAILASH_API_PATH}/order`;
const videoOrderApiUrl = `${process.env.SHIVA_KAILASH_API_PATH}/videoorder`;
const donateApiUrl = `${process.env.SHIVA_KAILASH_API_PATH}/donation`;
const coachingOrderApiUrl = `${process.env.SHIVA_KAILASH_API_PATH}/coachingorder`;
const courseOrderApiUrl = `${process.env.SHIVA_KAILASH_API_PATH}/courseorder`;

if (
  !process.env.STRIPE_SECRET_KEY ||
  !webhookSecret ||
  !process.env.SHIVA_KAILASH_API_KEY ||
  !orderApiUrl ||
  !videoOrderApiUrl ||
  !donateApiUrl ||
  !coachingOrderApiUrl ||
  !courseOrderApiUrl
) {
  console.error("Missing required environment variables.");
  throw new Error("Configuration error: Missing required environment variables.");
}

export default async function handler(req, res) {
  // Ensure the request is a POST
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  let event;

  // Verify the Stripe webhook signature
  try {
    const rawBody = await buffer(req);
    const signature = req.headers["stripe-signature"];
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: "Webhook signature verification failed." });
  }

  try {
    // Handle Stripe event types
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutSessionCompleted(event);
        break;

      default:
        console.warn(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error processing webhook event:", error.message);
    res.status(500).json({ error: "Internal Server Error." });
  }
}

/**
 * Handle checkout.session.completed event
 * @param {object} event - Stripe event object
 */
async function handleCheckoutSessionCompleted(event) {
  const session = event.data.object;

  if (session.metadata?.video) {
    await processVideoOrder(session);
  } else if (session.metadata?.donate) {
    await processDonation(session);
  } else if (session.metadata?.coaching) {
    await processCoachingOrder(session);
  } else if (session.metadata?.course) {
    await processCourseOrder(session);
  } else {
    await processProductOrder(session);
  }
}

/**
 * Process a donation order
 * @param {object} session - Stripe session object
 */
async function processDonation(session) {
  const payload = {
    sessionId: session.id,
    amountSubtotal: session.amount_subtotal,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerDetails: session.customer_details,
    paymentStatus: session.payment_status,
    donationMetadata: JSON.parse(session.metadata.donate),
  };

  console.log("Processing donation:", payload);

  const response = await fetch(donateApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.SHIVA_KAILASH_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Donation creation failed: ${errorText}`);
    throw new Error("Failed to create donation");
  }

  console.info("Donation created successfully.");
}

/**
 * Process a video order
 * @param {object} session - Stripe session object
 */
async function processVideoOrder(session) {
  const payload = {
    sessionId: session.id,
    amountSubtotal: session.amount_subtotal,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerDetails: session.customer_details,
    paymentStatus: session.payment_status,
    video: JSON.parse(session.metadata.video),
  };

  console.log("Processing video order:", payload);

  const response = await fetch(videoOrderApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.SHIVA_KAILASH_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Video order creation failed: ${errorText}`);
    throw new Error("Failed to create video order.");
  }

  console.info("Video order created successfully and email sent to user.");
}

/**
 * Process a product order
 * @param {object} session - Stripe session object
 */
async function processProductOrder(session) {
  const payload = {
    sessionId: session.id,
    amountSubtotal: session.amount_subtotal,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerDetails: session.customer_details,
    shippingDetails: session.shipping_details,
    paymentStatus: session.payment_status,
    items: JSON.parse(session.metadata.cart || "[]"),
  };

  console.log("Processing product order:", payload);

  const response = await fetch(orderApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.SHIVA_KAILASH_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Product order creation failed: ${errorText}`);
    throw new Error("Failed to create product order.");
  }

  console.info("Product order created successfully.");
}

/**
 * Process a coaching order
 * @param {object} session - Stripe session object
 */
async function processCoachingOrder(session) {
  const payload = {
    sessionId: session.id,
    amountSubtotal: session.amount_subtotal,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerDetails: session.customer_details,
    paymentStatus: session.payment_status,
    coaching: JSON.parse(session.metadata.coaching),
  };

  console.log("Processing coaching order:", payload);

  const response = await fetch(coachingOrderApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.SHIVA_KAILASH_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Coaching order creation failed: ${errorText}`);
    throw new Error("Failed to create coaching order.");
  }

  console.info("Coaching order created successfully.");
}

/**
 * Process a course order
 * @param {object} session - Stripe session object
 */
async function processCourseOrder(session) {
  const payload = {
    sessionId: session.id,
    amountSubtotal: session.amount_subtotal,
    amountTotal: session.amount_total,
    currency: session.currency,
    customerDetails: session.customer_details,
    paymentStatus: session.payment_status,
    course: JSON.parse(session.metadata.course),
  };

  console.log("Processing course order:", payload);

  const response = await fetch(courseOrderApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.SHIVA_KAILASH_API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`Course order creation failed: ${errorText}`);
    throw new Error("Failed to create course order.");
  }

  console.info("Course order created successfully.");
}
