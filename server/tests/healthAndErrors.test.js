import request from "supertest";
import app from "../app.js";

describe("Health & 404 Handler", () => {
  test("GET / returns running status", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      message: "Notely AI Backend Running 🚀",
    });
  });

  test("GET unknown route returns 404 JSON error", async () => {
    const res = await request(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("Route not found");
  });
});
