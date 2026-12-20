import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test_jwt_secret";
process.env.FIREBASE_API_KEY = "test_firebase_api_key";
process.env.NODE_ENV = "test";

const mockFetch = jest.fn();
global.fetch = mockFetch;

const mockUserModel = {
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
};

jest.unstable_mockModule("../models/user.model.js", () => ({
  default: mockUserModel,
}));

const { default: app } = await import("../app.js");

describe("Auth & Current User APIs", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("POST /api/v1/auth/google-auth returns 400 when the ID token is missing", async () => {
    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ name: "Alice", email: "alice@example.com" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  test("POST /api/v1/auth/google-auth creates a user from a verified Firebase token", async () => {
    const createdUser = {
      _id: "65a111111111111111111111",
      name: "Alice",
      email: "alice@example.com",
      credits: 50,
    };
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        users: [
          {
            email: "alice@example.com",
            emailVerified: true,
            displayName: "Alice",
            providerUserInfo: [{ providerId: "google.com" }],
          },
        ],
      }),
    });
    mockUserModel.findOne.mockResolvedValue(null);
    mockUserModel.create.mockResolvedValue(createdUser);

    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ idToken: "verified-firebase-token" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe("alice@example.com");
    expect(res.headers["set-cookie"]?.[0]).toContain("token=");
    expect(mockUserModel.create).toHaveBeenCalledWith({
      name: "Alice",
      email: "alice@example.com",
    });
    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ idToken: "verified-firebase-token" }),
      }),
    );
  });

  test("POST /api/v1/auth/google-auth returns 200 for existing user", async () => {
    const existingUser = {
      _id: "65a111111111111111111111",
      name: "Alice",
      email: "alice@example.com",
      credits: 40,
    };
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        users: [
          {
            email: "alice@example.com",
            emailVerified: true,
            displayName: "Alice",
            providerUserInfo: [{ providerId: "google.com" }],
          },
        ],
      }),
    });
    mockUserModel.findOne.mockResolvedValue(existingUser);

    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ idToken: "verified-firebase-token" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockUserModel.create).not.toHaveBeenCalled();
  });

  test("POST /api/v1/auth/google-auth rejects invalid Firebase tokens", async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 400 });

    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ idToken: "invalid-token" });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(mockUserModel.findOne).not.toHaveBeenCalled();
  });

  test("POST /api/v1/auth/google-auth rejects unverified emails", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        users: [
          {
            email: "alice@example.com",
            emailVerified: false,
            providerUserInfo: [{ providerId: "google.com" }],
          },
        ],
      }),
    });

    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ idToken: "unverified-token" });

    expect(res.status).toBe(401);
    expect(mockUserModel.findOne).not.toHaveBeenCalled();
  });

  test("POST /api/v1/auth/google-auth rejects non-Google Firebase providers", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        users: [
          {
            email: "alice@example.com",
            emailVerified: true,
            providerUserInfo: [{ providerId: "password" }],
          },
        ],
      }),
    });

    const res = await request(app)
      .post("/api/v1/auth/google-auth")
      .send({ idToken: "non-google-token" });

    expect(res.status).toBe(401);
    expect(mockUserModel.findOne).not.toHaveBeenCalled();
  });

  test("GET /api/v1/user/currentuser returns 401 when unauthenticated", async () => {
    const res = await request(app).get("/api/v1/user/currentuser");
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test("GET /api/v1/user/currentuser returns 401 for invalid token", async () => {
    const res = await request(app)
      .get("/api/v1/user/currentuser")
      .set("Cookie", ["token=invalid.jwt.token"]);
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test("GET /api/v1/user/currentuser returns 200 for valid token", async () => {
    const userId = "65a111111111111111111111";
    const token = jwt.sign({ userId }, process.env.JWT_SECRET);
    mockUserModel.findById.mockResolvedValue({
      _id: userId,
      name: "Alice",
      email: "alice@example.com",
      credits: 50,
    });

    const res = await request(app)
      .get("/api/v1/user/currentuser")
      .set("Cookie", [`token=${token}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe("alice@example.com");
  });

  test("GET /api/v1/auth/logout clears token cookie", async () => {
    const res = await request(app).get("/api/v1/auth/logout");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
