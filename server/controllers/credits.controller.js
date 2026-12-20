import Stripe from "stripe";
import User from "../models/user.model.js";
import env from "../config/env.js";
import AppError from "../utils/AppError.js";

const CREDIT_MAP = {
  100: 50,
  200: 120,
  500: 300,
};

const getStripeClient = () => {
  if (!env.stripeSecretKey) {
    throw new AppError("STRIPE_SECRET_KEY is not configured.", 500);
  }
  return new Stripe(env.stripeSecretKey);
};

export const createCreditsOrder = async (req, res, next) => {
  try {
    const userId = String(req.userId);
    const { amount } = req.body;

    if (!CREDIT_MAP[amount]) {
      return next(new AppError("Invalid credit plan.", 400));
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      success_url: `${env.clientUrl}/payment-success`,
      cancel_url: `${env.clientUrl}/payment-failed`,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${CREDIT_MAP[amount]} Credits`,
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId,
        credits: String(CREDIT_MAP[amount]),
      },
    });

    return res.status(200).json({
      success: true,
      url: session.url,
    });
  } catch (error) {
    return next(error);
  }
};

export const stripeWebhook = async (req, res, next) => {
  try {
    const sign = req.headers["stripe-signature"];
    if (!sign) {
      return res.status(400).send("Missing Stripe signature");
    }

    const stripe = getStripeClient();
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sign,
        env.stripeWebhookSecret,
      );
    } catch {
      return res.status(400).send("Webhook Error");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      const creditsToAdd = Number(session.metadata?.credits);

      if (!userId || !Number.isFinite(creditsToAdd) || creditsToAdd <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid metadata",
        });
      }

      const user = await User.findByIdAndUpdate(
        userId,
        {
          $inc: { credits: creditsToAdd },
          $set: { isCreditAvailable: true },
        },
        { new: true },
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found for credit update",
        });
      }
    }

    return res.json({ received: true });
  } catch (error) {
    return next(error);
  }
};
