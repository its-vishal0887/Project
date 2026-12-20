import Notes from "../models/notes.model.js";
import User from "../models/user.model.js";
import AppError from "../utils/AppError.js";

export const getMyNotes = async (req, res, next) => {
  try {
    const notes = await Notes.find({ user: req.userId })
      .select(
        "topic classLevel examType revisionMode includeDiagram includeChart createdAt updatedAt",
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      notes,
    });
  } catch (error) {
    return next(error);
  }
};

export const getSingleNotes = async (req, res, next) => {
  try {
    const note = await Notes.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!note) {
      return next(new AppError("Notes not found.", 404));
    }

    return res.status(200).json({
      success: true,
      _id: note._id,
      content: note.content,
      topic: note.topic,
      classLevel: note.classLevel,
      examType: note.examType,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateNotes = async (req, res, next) => {
  try {
    const updates = {};
    const allowedFields = ["topic", "classLevel", "examType", "content"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return next(new AppError("No valid fields provided for update.", 400));
    }

    const note = await Notes.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!note) {
      return next(new AppError("Notes not found.", 404));
    }

    return res.status(200).json({
      success: true,
      message: "Notes updated successfully.",
      note,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteNotes = async (req, res, next) => {
  try {
    const note = await Notes.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!note) {
      return next(new AppError("Notes not found.", 404));
    }

    await User.findByIdAndUpdate(req.userId, {
      $pull: { notes: note._id },
    });

    return res.status(200).json({
      success: true,
      message: "Notes deleted successfully.",
      deletedId: note._id,
    });
  } catch (error) {
    return next(error);
  }
};
