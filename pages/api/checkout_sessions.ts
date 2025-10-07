import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2024-12-18.acacia',
});

const ALLOWED_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = [
  'AC','AD','AE','AF','AG','AI','AL','AM','AO','AQ','AR','AT','AU','AW','AX','AZ',
  'BA','BB','BD','BE','BF','BG','BH','BI','BJ','BL','BM','BN','BO','BQ','BR','BS',
  'BT','BV','BW','BY','BZ','CA','CD','CF','CG','CH','CI','CK','CL','CM','CN','CO',
  'CR','CV','CW','CY','CZ','DE','DJ','DK','DM','DO','DZ','EC','EE','EG','EH','ER',
  'ES','ET','FI','FJ','FK','FO','FR','GA','GB','GD','GE','GF','GG','GH','GI','GL',
  'GM','GN','GP','GQ','GR','GS','GT','GU','GW','GY','HK','HN','HR','HT','HU','ID',
  'IE','IL','IM','IN','IO','IQ','IS','IT','JE','JM','JO','JP','KE','KG','KH','KI',
  'KM','KN','KR','KW','KY','KZ','LA','LB','LC','LI','LK','LR','LS','LT','LU','LV',
  'LY','MA','MC','MD','ME','MF','MG','MK','ML','MM','MN','MO','MQ','MR','MS','MT',
  'MU','MV','MW','MX','MY','MZ','NA','NC','NE','NG','NI','NL','NO','NP','NR','NU',
  'NZ','OM','PA','PE','PF','PG','PH','PK','PL','PM','PN','PR','PS','PT','PY','QA',
  'RE','RO','RS','RU','RW','SA','SB','SC','SE','SG','SH','SI','SJ','SK','SL',
  'SM','SN','SO','SR','SS','ST','SV','SX','SZ','TA','TC','TD','TF','TG','TH','TJ',
  'TK','TL','TM','TN','TO','TR','TT','TV','TW','TZ','UA','UG','US','UY','UZ','VA',
  'VC','VE','VG','VN','VU','WF','WS','XK','YE','YT','ZA','ZM','ZW','ZZ'
];

const MALA_PRODUCT_ID = "898d85b9-850f-4e4e-96dc-0bb6288e2d89"; // Consecrated Rudraksha Mala

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).end('Method Not Allowed');
  }

  const { cart } = req.body;

  // Validate cart input
  if (
    !Array.isArray(cart) ||
    cart.length === 0 ||
    cart.some((item) => !item.name || !item.price || !item.quantity || !item.images)
  ) {
    return res.status(400).json({ error: 'Invalid cart format or empty cart' });
  }

  // Check if the Mala product is present
  const cartHasMala = cart.some((item) => item.id === MALA_PRODUCT_ID);

  const totalAmount = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const currency = 'usd';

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
        allowed_countries: ALLOWED_COUNTRIES,
      },

      // Only add shipping fee when Mala is in the cart
      ...(cartHasMala
        ? {
            shipping_options: [
              {
                shipping_rate_data: {
                  display_name: 'Flat rate shipping',
                  type: 'fixed_amount',
                  fixed_amount: { amount: 2000, currency: 'usd' },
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
