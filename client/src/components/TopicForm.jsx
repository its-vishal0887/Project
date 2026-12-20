import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { generateNotes } from "../services/api.js";
import { useDispatch } from "react-redux";
import { updateCredits } from "../redux/userSlice.js";

const TopicForm = ({ setResult, setLoading, loading, setError }) => {
  const [topic, setTopic] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [examType, setExamType] = useState("");
  const [revisionMode, setRevisionMode] = useState(false);
  const [includeDiagram, setIncludeDiagram] = useState(false);
  const [includeChart, setIncludeChart] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const dispatch = useDispatch();

  const validateForm = () => {
    const errors = {};
    const trimmedTopic = topic.trim();

    if (!trimmedTopic) {
      errors.topic = "Please enter a topic.";
    } else if (trimmedTopic.length < 2 || trimmedTopic.length > 150) {
      errors.topic = "Topic must be between 2 and 150 characters.";
    }

    if (classLevel.trim().length > 80) {
      errors.classLevel = "Class / Level must be under 80 characters.";
    }

    if (examType.trim().length > 80) {
      errors.examType = "Exam Type must be under 80 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setError("Please fix the highlighted fields.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const result = await generateNotes({
        topic: topic.trim(),
        classLevel: classLevel.trim(),
        examType: examType.trim(),
        revisionMode,
        includeDiagram,
        includeChart,
      });
      setResult(result.data);
      setLoading(false);
      setClassLevel("");
      setTopic("");
      setExamType("");
      setFieldErrors({});
      setIncludeChart(false);
      setRevisionMode(false);
      setIncludeDiagram(false);

      if (typeof result.creditsLeft === "number") {
        dispatch(updateCredits(result.creditsLeft));
      }
    } catch (error) {
      setError(error.message || "Failed to fetch notes from server");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading) {
      setProgress(0);
      setProgressText("");
      return;
    }
    let value = 0;

    const interval = setInterval(() => {
      value += Math.random() * 8;
      if (value >= 95) {
        value = 95;
        setProgressText("Almost done...");
        clearInterval(interval);
      } else if (value > 70) {
        setProgressText("Finalizing notes...");
      } else if (value > 40) {
        setProgressText("Processing content...");
      } else {
        setProgressText("Generating notes...");
      }

      setProgress(Math.floor(value));
    }, 700);

    return () => clearInterval(interval);
  }, [loading]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-linear-to-br from-white via-[#f8faff] to-[#eef2ff] backdrop-blur-xl border border-white shadow-[0_18px_45px_rgba(148,163,184,0.24)] p-6 sm:p-8 space-y-5 text-slate-900"
    >
      <div>
        <input
          type="text"
          aria-label="Topic"
          className="w-full p-3.5 rounded-xl bg-white border border-slate-200/80 placeholder-slate-400 text-slate-800 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
          placeholder="Enter topic (e.g. Web Development)"
          onChange={(e) => {
            setTopic(e.target.value);
            if (fieldErrors.topic) setFieldErrors({ ...fieldErrors, topic: "" });
          }}
          value={topic}
        />
        {fieldErrors.topic && (
          <p role="alert" className="mt-1.5 text-xs text-red-600 font-medium">
            {fieldErrors.topic}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input
            type="text"
            aria-label="Class or Level"
            className="w-full p-3.5 rounded-xl bg-white border border-slate-200/80 placeholder-slate-400 text-slate-800 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
            placeholder="Class / Level (e.g. Class 10)"
            onChange={(e) => setClassLevel(e.target.value)}
            value={classLevel}
          />
          {fieldErrors.classLevel && (
            <p role="alert" className="mt-1.5 text-xs text-red-600 font-medium">
              {fieldErrors.classLevel}
            </p>
          )}
        </div>
        <div>
          <input
            type="text"
            aria-label="Exam Type"
            className="w-full p-3.5 rounded-xl bg-white border border-slate-200/80 placeholder-slate-400 text-slate-800 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
            placeholder="Exam Type (e.g. CBSE, JEE, NEET)"
            onChange={(e) => setExamType(e.target.value)}
            value={examType}
          />
          {fieldErrors.examType && (
            <p role="alert" className="mt-1.5 text-xs text-red-600 font-medium">
              {fieldErrors.examType}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5 pt-1">
        <Toggle
          label="Exam Revision Mode"
          checked={revisionMode}
          onChange={() => setRevisionMode(!revisionMode)}
        />
        <Toggle
          label="Include Diagram"
          checked={includeDiagram}
          onChange={() => setIncludeDiagram(!includeDiagram)}
        />
        <Toggle
          label="Include Charts"
          checked={includeChart}
          onChange={() => setIncludeChart(!includeChart)}
        />
      </div>

      <motion.button
        type="button"
        onClick={handleSubmit}
        whileHover={!loading ? { y: -1, scale: 1.01 } : {}}
        whileTap={!loading ? { scale: 0.99 } : {}}
        disabled={loading}
        className={`w-full mt-2 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-3 transition cursor-pointer ${
          loading
            ? "bg-slate-200 text-slate-500 cursor-not-allowed"
            : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-[0_12px_28px_rgba(99,102,241,0.3)]"
        }`}
      >
        {loading ? "Generating Notes..." : "Generate Notes"}
      </motion.button>

      {loading && (
        <div className="mt-4 space-y-2">
          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <motion.div
              className="h-full bg-linear-to-r from-indigo-500 via-indigo-400 to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut", duration: 0.6 }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-600">
            <span>{progressText}</span>
            <span>{progress}%</span>
          </div>
          <p className="text-xs text-slate-400 text-center">
            This may take up to 1-2 minutes. Please don&apos;t close or refresh
            the page.
          </p>
        </div>
      )}
    </motion.div>
  );
};

function Toggle({ label, checked, onChange }) {
  return (
    <div
      className="flex items-center gap-3 cursor-pointer select-none"
      onClick={onChange}
    >
      <motion.div
        animate={{
          backgroundColor: checked ? "#4f46e5" : "#e2e8f0",
        }}
        transition={{ duration: 0.2 }}
        className="relative w-11 h-6 rounded-full border border-slate-200"
      >
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow-sm"
          style={{ left: checked ? "1.35rem" : "0.2rem" }}
        />
      </motion.div>
      <span
        className={`text-sm font-medium transition-colors ${
          checked ? "text-indigo-700" : "text-slate-600"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export default TopicForm;
