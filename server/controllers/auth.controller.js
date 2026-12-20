import User from "../models/user.model.js";
import env from "../config/env.js";
import { generateToken } from "../utils/token.js";

const getCookieOptions = () => {
  const isProduction = env.nodeEnv === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
};

const verifyFirebaseIdToken = async (idToken) => {
  if (!env.firebaseApiKey) {
    const error = new Error("Firebase API key is not configured on the server.");
    error.statusCode = 500;
    throw error;
  }

  const endpoint = new URL(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup",
  );
  endpoint.searchParams.set("key", env.firebaseApiKey);

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  } catch {
    const error = new Error("Firebase identity service is unavailable.");
    error.statusCode = 502;
    throw error;
  }

  if (!response.ok) {
    const invalidToken = response.status === 400 || response.status === 401;
    const error = new Error(
      invalidToken
        ? "Invalid or expired sign-in token."
        : "Firebase identity service could not verify the token.",
    );
    error.statusCode = invalidToken ? 401 : 502;
    throw error;
  }

  const { users } = await response.json();
  const user = users?.[0];
  if (
    !user?.email ||
    !user.emailVerified ||
    !user.providerUserInfo?.some(
      (provider) => provider.providerId === "google.com",
    )
  ) {
    const error = new Error("A verified Google account is required to sign in.");
    error.statusCode = 401;
    throw error;
  }

  return {
    email: user.email,
    name: user.displayName || user.email.split("@")[0],
  };
};

export const googleAuth = async (req, res, next) => {
  try {
    const { email, name } = await verifyFirebaseIdToken(req.body.idToken);
    let user = await User.findOne({ email });
    const isNewUser = !user;

    if (!user) {
      user = await User.create({ name, email });
    }

    const token = generateToken(user._id);
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(isNewUser ? 201 : 200).json({
      success: true,
      message: isNewUser ? "User created successfully." : "Signed in successfully.",
      user,
    });
  } catch (error) {
    return next(error);
  }
};

export const logOut = async (req, res, next) => {
  try {
    res.clearCookie("token", getCookieOptions());
    return res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    return next(error);
  }
};
