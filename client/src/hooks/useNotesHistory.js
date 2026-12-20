import { useCallback, useEffect, useState } from "react";
import { deleteNote, getMyNotes, getNoteById, updateNote } from "../services/api";

export const useNotesHistory = () => {
  const [topics, setTopics] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [noteLoading, setNoteLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchNotes = useCallback(async () => {
    setListLoading(true);
    setError("");
    try {
      const notes = await getMyNotes();
      setTopics(notes);
    } catch (err) {
      setError(err.message || "Failed to load notes");
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const openNote = useCallback(async (noteId) => {
    setNoteLoading(true);
    setError("");
    setActiveNoteId(noteId);
    try {
      const res = await getNoteById(noteId);
      setSelectedNote(res.content);
    } catch (err) {
      setError(err.message || "Failed to load note");
    } finally {
      setNoteLoading(false);
    }
  }, []);

  const renameNote = useCallback(async (noteId, newTopic) => {
    const trimmed = newTopic.trim();
    if (trimmed.length < 2) {
      throw new Error("Topic must be at least 2 characters.");
    }
    const res = await updateNote(noteId, { topic: trimmed });
    setTopics((prev) =>
      prev.map((item) =>
        item._id === noteId ? { ...item, topic: res.note.topic } : item,
      ),
    );
    return res.note;
  }, []);

  const removeNote = useCallback(
    async (noteId) => {
      await deleteNote(noteId);
      setTopics((prev) => prev.filter((item) => item._id !== noteId));
      if (activeNoteId === noteId) {
        setActiveNoteId(null);
        setSelectedNote(null);
      }
    },
    [activeNoteId],
  );

  return {
    topics,
    selectedNote,
    activeNoteId,
    listLoading,
    noteLoading,
    error,
    fetchNotes,
    openNote,
    renameNote,
    removeNote,
  };
};
