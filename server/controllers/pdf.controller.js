import PDFDocument from "pdfkit";
import AppError from "../utils/AppError.js";

export const pdfDownload = async (req, res, next) => {
  try {
    const { result } = req.body;
    if (!result || typeof result !== "object") {
      return next(new AppError("No valid note content provided.", 400));
    }

    const doc = new PDFDocument({ margin: 50 });
    doc.on("error", next);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Notely-Notes.pdf"',
    );

    doc.pipe(res);

    doc.fontSize(20).text("Notely", { align: "center" });
    doc.moveDown();

    if (result.importance) {
      doc.fontSize(14).text(`Importance: ${result.importance}`);
      doc.moveDown();
    }

    const subTopics = result.subTopics || {};
    if (Object.keys(subTopics).length > 0) {
      doc.fontSize(16).text("Sub Topics");
      doc.moveDown(0.5);

      Object.entries(subTopics).forEach(([star, topics]) => {
        doc.moveDown(0.5);
        doc.fontSize(13).text(`${star} Topics:`);
        (Array.isArray(topics) ? topics : []).forEach((t) => {
          doc.fontSize(12).text(`• ${t}`);
        });
      });

      doc.moveDown();
    }

    doc.fontSize(16).text("Notes");
    doc.moveDown(0.5);
    doc.fontSize(12).text(String(result.notes || "").replace(/[#*]/g, ""));
    doc.moveDown();

    const revisionPoints = Array.isArray(result.revisionPoints)
      ? result.revisionPoints
      : [];
    if (revisionPoints.length > 0) {
      doc.fontSize(16).text("Revision Points");
      doc.moveDown(0.5);
      revisionPoints.forEach((p) => {
        doc.fontSize(12).text(`• ${p}`);
      });
      doc.moveDown();
    }

    const questions = result.questions || {};
    doc.fontSize(16).text("Important Questions");
    doc.moveDown(0.5);

    doc.fontSize(13).text("Short Questions:");
    (Array.isArray(questions.short) ? questions.short : []).forEach((q) => {
      doc.fontSize(12).text(`• ${q}`);
    });
    doc.moveDown(0.5);

    doc.fontSize(13).text("Long Questions:");
    (Array.isArray(questions.long) ? questions.long : []).forEach((q) => {
      doc.fontSize(12).text(`• ${q}`);
    });
    doc.moveDown(0.5);

    if (questions.diagram) {
      doc.fontSize(13).text("Diagram Question:");
      doc.fontSize(12).text(String(questions.diagram));
    }

    doc.end();
  } catch (error) {
    return next(error);
  }
};
