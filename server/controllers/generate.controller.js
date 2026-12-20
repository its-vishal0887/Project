import Notes from "../models/notes.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import { generateGeminiResponse } from "../services/gemini.services.js";
import { buildPrompt } from "../utils/promptBuilder.js";

const NOTE_GENERATION_COST = 10;

export const generateNotes = async (req, res, next) => {
  try {
    const {
      topic,
      classLevel = "",
      examType = "",
      revisionMode = false,
      includeDiagram = false,
      includeChart = false,
    } = req.body;

    const user = await User.findById(req.userId);
    if (!user) {
      return next(new AppError("User not found.", 404));
    }

    if (user.credits < NOTE_GENERATION_COST) {
      user.isCreditAvailable = false;
      await user.save();
      return next(
        new AppError("Insufficient credits. Please buy more credits to continue.", 403),
      );
    }

    const prompt = buildPrompt({
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
    });

    const aiResponse = await generateGeminiResponse(prompt);

    const notes = await Notes.create({
      user: user._id,
      topic,
      classLevel,
      examType,
      revisionMode,
      includeDiagram,
      includeChart,
      content: aiResponse,
    });

    user.credits -= NOTE_GENERATION_COST;
    if (user.credits <= 0) {
      user.isCreditAvailable = false;
    }
    if (!Array.isArray(user.notes)) {
      user.notes = [];
    }
    user.notes.push(notes._id);
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Notes generated successfully.",
      data: aiResponse,
      noteId: notes._id,
      creditsLeft: user.credits,
    });
  } catch (error) {
    return next(error);
  }
};
