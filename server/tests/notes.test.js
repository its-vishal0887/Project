import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test_jwt_secret";
process.env.NODE_ENV = "test";

const USER_ID = "65a111111111111111111111";
const NOTE_ID = "65b222222222222222222222";
const authToken = jwt.sign({ userId: USER_ID }, process.env.JWT_SECRET);

const mockUserModel = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

const mockNotesModel = {
  create: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
};

const mockGenerateGeminiResponse = jest.fn();

jest.unstable_mockModule("../models/user.model.js", () => ({
  default: mockUserModel,
}));

jest.unstable_mockModule("../models/notes.model.js", () => ({
  default: mockNotesModel,
}));

jest.unstable_mockModule("../services/gemini.services.js", () => ({
  generateGeminiResponse: mockGenerateGeminiResponse,
}));

const { default: app } = await import("../app.js");

describe("Notes CRUD & Generation APIs", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("POST /api/v1/notes/generate-notes returns 401 without auth", async () => {
    const res = await request(app)
      .post("/api/v1/notes/generate-notes")
      .send({ topic: "Operating Systems" });

    expect(res.status).toBe(401);
  });

  test("POST /api/v1/notes/generate-notes returns 400 when topic is empty", async () => {
    const res = await request(app)
      .post("/api/v1/notes/generate-notes")
      .set("Cookie", [`token=${authToken}`])
      .send({ topic: "" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test("POST /api/v1/notes/generate-notes returns 403 when credits < 10", async () => {
    const userDoc = {
      _id: USER_ID,
      credits: 5,
      isCreditAvailable: true,
      save: jest.fn().mockResolvedValue(true),
    };
    mockUserModel.findById.mockResolvedValue(userDoc);

    const res = await request(app)
      .post("/api/v1/notes/generate-notes")
      .set("Cookie", [`token=${authToken}`])
      .send({ topic: "Binary Trees" });

    expect(res.status).toBe(403);
    expect(res.body.message).toContain("Insufficient credits");
  });

  test("POST /api/v1/notes/generate-notes generates note and deducts 10 credits", async () => {
    const userDoc = {
      _id: USER_ID,
      credits: 50,
      isCreditAvailable: true,
      notes: [],
      save: jest.fn().mockResolvedValue(true),
    };
    mockUserModel.findById.mockResolvedValue(userDoc);

    const aiPayload = {
      subTopics: { "⭐": ["BST"], "⭐⭐": [], "⭐⭐⭐": [] },
      importance: "⭐⭐",
      notes: "## Binary Trees\n- Root node",
      revisionPoints: ["Root has no parent"],
      questions: { short: ["Define BST"], long: ["Explain traversals"], diagram: "" },
      diagram: { type: "graph", data: "" },
      charts: [],
    };
    mockGenerateGeminiResponse.mockResolvedValue(aiPayload);
    mockNotesModel.create.mockResolvedValue({ _id: NOTE_ID, topic: "Binary Trees" });

    const res = await request(app)
      .post("/api/v1/notes/generate-notes")
      .set("Cookie", [`token=${authToken}`])
      .send({ topic: "Binary Trees", classLevel: "B.Tech", examType: "Semester" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.creditsLeft).toBe(40);
    expect(res.body.noteId).toBe(NOTE_ID);
    expect(userDoc.save).toHaveBeenCalled();
  });

  test("GET /api/v1/notes/getnotes returns user notes", async () => {
    const sortMock = jest.fn().mockResolvedValue([{ _id: NOTE_ID, topic: "Binary Trees" }]);
    const selectMock = jest.fn().mockReturnValue({ sort: sortMock });
    mockNotesModel.find.mockReturnValue({ select: selectMock });

    const res = await request(app)
      .get("/api/v1/notes/getnotes")
      .set("Cookie", [`token=${authToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.notes).toHaveLength(1);
  });

  test("GET /api/v1/notes/:id returns 400 for invalid ObjectId", async () => {
    const res = await request(app)
      .get("/api/v1/notes/invalid-id")
      .set("Cookie", [`token=${authToken}`]);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain("Invalid note ID");
  });

  test("GET /api/v1/notes/:id returns 404 when note does not exist", async () => {
    mockNotesModel.findOne.mockResolvedValue(null);

    const res = await request(app)
      .get(`/api/v1/notes/${NOTE_ID}`)
      .set("Cookie", [`token=${authToken}`]);

    expect(res.status).toBe(404);
  });

  test("PATCH /api/v1/notes/:id updates note topic", async () => {
    mockNotesModel.findOneAndUpdate.mockResolvedValue({
      _id: NOTE_ID,
      topic: "AVL Trees",
    });

    const res = await request(app)
      .patch(`/api/v1/notes/${NOTE_ID}`)
      .set("Cookie", [`token=${authToken}`])
      .send({ topic: "AVL Trees" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.note.topic).toBe("AVL Trees");
  });

  test("DELETE /api/v1/notes/:id deletes note and pulls reference from user", async () => {
    mockNotesModel.findOneAndDelete.mockResolvedValue({ _id: NOTE_ID });
    mockUserModel.findByIdAndUpdate.mockResolvedValue({ _id: USER_ID });

    const res = await request(app)
      .delete(`/api/v1/notes/${NOTE_ID}`)
      .set("Cookie", [`token=${authToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.deletedId).toBe(NOTE_ID);
    expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(USER_ID, {
      $pull: { notes: NOTE_ID },
    });
  });
});
