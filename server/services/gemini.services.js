import env from "../config/env.js";
import AppError from "../utils/AppError.js";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent";

const parseGeminiJson = (rawText) => {
  const cleaned = rawText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: extract the first JSON object if surrounding prose is present
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new AppError("Gemini returned invalid JSON output.", 502);
  }
};

export const generateGeminiResponse = async (prompt) => {
  if (!env.geminiApiKey) {
    throw new AppError("GEMINI_API_KEY is not configured.", 500);
  }

  const response = await fetch(`${GEMINI_URL}?key=${env.geminiApiKey}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(`Gemini API request failed: ${errText}`, 502);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new AppError("No text returned from Gemini.", 502);
  }

  return parseGeminiJson(text);
};
