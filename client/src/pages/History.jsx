import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { GiHamburgerMenu } from "react-icons/gi";
import FinalResult from "../components/FinalResult";
import logo from "../assets/logo.png";
import { useNotesHistory } from "../hooks/useNotesHistory";
import { useToast } from "../context/ToastContext";

const History = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingTopic, setEditingTopic] = useState("");
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const credits = userData?.user?.credits ?? 0;
  const { showToast } = useToast();

  const {
    topics,
    selectedNote,
    activeNoteId,
    listLoading,
    noteLoading,
    error,
    openNote,
    renameNote,
    removeNote,
  } = useNotesHistory();

  useEffect(() => {
    if (window.innerWidth >= 1024) {
      setIsSidebarOpen(true);
    }
  }, []);

  const handleSelectNote = (noteId) => {
    openNote(noteId);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleSaveRename = async (e, noteId) => {
    e.stopPropagation();
    try {
      await renameNote(noteId, editingTopic);
      setEditingId(null);
      showToast("Topic updated", "success");
    } catch (err) {
      showToast(err.message || "Failed to update topic", "error");
    }
  };

  const handleDeleteNote = async (e, noteId) => {
    e.stopPropagation();
    try {
      await removeNote(noteId);
      showToast("Note deleted", "success");
    } catch (err) {
      showToast(err.message || "Failed to delete note", "error");
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#f8f9fd] via-[#f3f6fc] to-[#eaeffe] px-4 sm:px-6 py-6 text-slate-900">
      <div className="max-w-6xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-2xl bg-white/85 backdrop-blur-xl border border-white px-6 py-4 items-start flex justify-between md:items-center gap-4 flex-wrap shadow-[0_10px_35px_rgba(148,163,184,0.22)]"
        >
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img
              src={logo}
              alt="Notely"
              className="w-8 h-8 rounded-lg object-contain"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Note<span className="text-indigo-500">ly</span>
              </h1>
              <p className="text-xs text-slate-500">
                Capture ideas, effortlessly — AI powered notes &amp; revision
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {!isSidebarOpen && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Open sidebar"
                className="lg:hidden text-slate-700 text-2xl"
              >
                <GiHamburgerMenu />
              </button>
            )}
            <button
              type="button"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-slate-800 text-xs font-semibold shadow-sm cursor-pointer"
              onClick={() => navigate("/pricing")}
            >
              <span className="text-sm">💠</span>
              <span>{credits}</span>
              <span className="ml-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-slate-900 text-white text-[10px] font-bold">
                +
              </span>
            </button>
          </div>
        </motion.header>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                className="fixed lg:static top-0 left-0 z-50 lg:z-auto w-72 lg:w-auto h-full lg:h-[75vh] lg:col-span-1 bg-white/95 lg:bg-white/85 backdrop-blur-xl border border-white shadow-[0_14px_34px_rgba(148,163,184,0.22)] p-5 overflow-y-auto lg:rounded-2xl"
              >
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="lg:hidden text-slate-700 text-sm font-medium mb-4"
                >
                  ⬅️ Back
                </button>
                <div className="mb-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => navigate("/notes")}
                    className="w-full px-3.5 py-2.5 rounded-xl text-start text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition cursor-pointer"
                  >
                    ➕ New notes
                  </button>
                  <hr className="border-slate-200/70 my-3" />

                  <h2 className="mb-3 text-sm font-bold text-slate-800">
                    📚 Your Notes
                  </h2>
                  {listLoading && (
                    <p className="text-xs text-slate-500">
                      Loading saved notes...
                    </p>
                  )}
                  {!listLoading && topics.length === 0 && (
                    <p className="text-xs text-slate-500">
                      No notes created yet
                    </p>
                  )}

                  <ul className="space-y-2.5">
                    {topics.map((t) => (
                      <li
                        onClick={() => handleSelectNote(t._id)}
                        key={t._id}
                        className={`cursor-pointer rounded-xl p-3 border transition-all ${
                          activeNoteId === t._id
                            ? "bg-indigo-50 border-indigo-400 shadow-xs"
                            : "bg-slate-50/70 border-slate-200/80 hover:bg-white"
                        }`}
                      >
                        {editingId === t._id ? (
                          <div
                            className="flex flex-col gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="text"
                              value={editingTopic}
                              onChange={(e) => setEditingTopic(e.target.value)}
                              aria-label="Edit topic name"
                              className="w-full rounded-lg bg-white border border-slate-300 px-2 py-1 text-xs text-slate-800 focus:outline-none"
                            />
                            <div className="flex gap-2 text-xs">
                              <button
                                type="button"
                                onClick={(e) => handleSaveRename(e, t._id)}
                                className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-medium"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-800">
                              {t.topic}
                            </p>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                aria-label={`Edit ${t.topic}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingId(t._id);
                                  setEditingTopic(t.topic);
                                }}
                                className="text-[11px] text-slate-600 hover:text-indigo-700 px-1.5 py-0.5 rounded bg-white border border-slate-200"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${t.topic}`}
                                onClick={(e) => handleDeleteNote(e, t._id)}
                                className="text-[11px] text-red-600 hover:text-red-700 px-1.5 py-0.5 rounded bg-red-50 border border-red-200"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5 mt-2 text-[11px]">
                          {t.classLevel && (
                            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                              {t.classLevel}
                            </span>
                          )}
                          {t.examType && (
                            <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                              {t.examType}
                            </span>
                          )}
                        </div>

                        <div className="flex gap-2.5 mt-2 text-[11px] text-slate-500">
                          {t.revisionMode && <span>⚡ Revision</span>}
                          {t.includeDiagram && <span>📊 Diagram</span>}
                          {t.includeChart && <span>📈 Chart</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-3 rounded-2xl bg-white border border-white shadow-[0_14px_34px_rgba(148,163,184,0.2)] p-6 min-h-[75vh]"
          >
            {noteLoading && (
              <p className="text-center text-slate-500 text-sm">
                Loading notes...
              </p>
            )}
            {!noteLoading && !selectedNote && (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                Select a topic from the Sidebar
              </div>
            )}

            {!noteLoading && selectedNote && (
              <FinalResult result={selectedNote} />
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default History;
