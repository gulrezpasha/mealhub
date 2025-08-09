const express = require("express");
const router = express.Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

router.post("/create-checkout-session", async (req, res) => {
  console.log("Payment route hit, request body:", req.body);

  const items = req.body.items;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Items array missing or empty" });
  }

  for (const item of items) {
    if (!item.name || !item.price || !item.quantity) {
      return res.status(400).json({ error: "Invalid item data", item });
    }
    if (typeof item.price !== "number" || typeof item.quantity !== "number") {
      return res.status(400).json({ error: "Price and quantity must be numbers", item });
    }
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: items.map(item => ({
        price_data: {
          currency: "inr",
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100), // price in paise
        },
        quantity: item.quantity,
      })),
      success_url: process.env.SUCCESS_URL,
      cancel_url: process.env.CANCEL_URL,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Stripe Error:", err);
    res.status(500).json({ error: err.raw ? err.raw.message : err.message });
  }
});

module.exports = router;

