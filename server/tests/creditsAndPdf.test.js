import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.js";

process.env.JWT_SECRET = "test_jwt_secret";
const authToken = jwt.sign({ userId: "65a111111111111111111111" }, process.env.JWT_SECRET);

describe("Credits & PDF Validation APIs", () => {
  test("POST /api/v1/credit/order rejects invalid credit plan", async () => {
    const res = await request(app)
      .post("/api/v1/credit/order")
      .set("Cookie", [`token=${authToken}`])
      .send({ amount: 999 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/v1/pdf/generate-pdf rejects missing result", async () => {
    const res = await request(app)
      .post("/api/v1/pdf/generate-pdf")
      .set("Cookie", [`token=${authToken}`])
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/v1/pdf/generate-pdf returns PDF stream for valid note", async () => {
    const res = await request(app)
      .post("/api/v1/pdf/generate-pdf")
      .set("Cookie", [`token=${authToken}`])
      .send({
        result: {
          importance: "⭐⭐",
          subTopics: { "⭐": ["Topic A"] },
          notes: "Sample note content",
          revisionPoints: ["Point 1"],
          questions: { short: ["Q1"], long: ["Q2"], diagram: "Draw X" },
        },
      });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("application/pdf");
  });
});
