import { motion } from "motion/react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import TopicForm from "../components/TopicForm";
import { useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import FinalResult from "../components/FinalResult.jsx";
import logo from "../assets/logo.png";

function Notes() {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const credits = userData?.user?.credits ?? 0;
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  return (
    <div className="min-h-screen bg-linear-to-br from-[#f8f9fd] via-[#f3f6fc] to-[#eaeffe] px-4 sm:px-6 py-6 text-slate-900">
      <div className="max-w-6xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 rounded-2xl bg-white/85 backdrop-blur-xl border border-white px-6 py-4 shadow-[0_10px_35px_rgba(148,163,184,0.22)] items-start flex md:items-center justify-between gap-4 flex-col md:flex-row"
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
            <button
              type="button"
              onClick={() => navigate("/history")}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-white border border-slate-200/80 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              📚 Your Notes
            </button>
          </div>
        </motion.header>

        <motion.div className="mb-10">
          <TopicForm
            loading={loading}
            setResult={setResult}
            setLoading={setLoading}
            setError={setError}
          />
        </motion.div>

        {loading && (
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="text-center text-indigo-700 font-medium mb-6 text-sm"
          >
            Generating exam-focused notes...
          </motion.div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-center text-red-700 text-sm font-medium"
          >
            {error}
          </div>
        )}

        {!result && (
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="h-64 rounded-2xl flex flex-col items-center justify-center bg-white/70 backdrop-blur-lg border border-dashed border-slate-300 text-slate-500 shadow-inner"
          >
            <span className="text-4xl mb-3">📘</span>
            <p className="text-sm">Generated notes will appear here</p>
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col lg:grid lg:grid-cols-4 gap-6"
          >
            <div className="lg:col-span-1">
              <Sidebar result={result} />
            </div>
            <div className="lg:col-span-3 rounded-2xl bg-white border border-white shadow-[0_14px_34px_rgba(148,163,184,0.2)] p-6">
              <FinalResult result={result} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Notes;
