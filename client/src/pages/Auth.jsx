import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { motion } from "motion/react";
import { FcGoogle } from "react-icons/fc";

import { auth, provider } from "../utils/firebase";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { googleSignIn } from "../services/api";
import logo from "../assets/logo.png";

const Auth = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleAuth = async () => {
    setError("");
    setLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      const user = response.user;
      const idToken = await user.getIdToken();
      const result = await googleSignIn({ idToken });
      dispatch(setUserData(result));
    } catch (err) {
      setError(err?.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-linear-to-br from-[#f8f9fd] via-[#f3f6fc] to-[#eaeffe] text-slate-900 px-6 sm:px-8 pb-16">
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto mt-6 rounded-2xl bg-white/85 backdrop-blur-xl border border-white px-6 sm:px-8 py-4 shadow-[0_10px_35px_rgba(148,163,184,0.22)] flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <img
            src={logo}
            alt="Notely"
            className="w-9 h-9 rounded-xl object-contain"
          />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Note<span className="text-indigo-500">ly</span>
            </h1>
            <p className="text-xs text-slate-500">
              Capture ideas, effortlessly — AI powered notes &amp; revision
            </p>
          </div>
        </div>
      </motion.header>

      <main className="max-w-6xl mx-auto pt-14 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight bg-linear-to-r from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent">
            Learn More.
            <br />
            Write Less.
            <br />
            Achieve More.
          </h2>

          <motion.button
            type="button"
            disabled={loading}
            onClick={handleGoogleAuth}
            whileHover={!loading ? { y: -2, scale: 1.02 } : {}}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 250, damping: 20 }}
            className="mt-8 px-7 py-3.5 rounded-xl flex items-center gap-3 bg-linear-to-b from-white to-[#eef2ff] border border-white text-slate-800 font-semibold text-sm shadow-[0_14px_32px_rgba(148,163,184,0.32)] hover:shadow-[0_18px_38px_rgba(99,102,241,0.22)] transition disabled:opacity-60 cursor-pointer"
          >
            <FcGoogle size={20} />
            {loading ? "Signing in..." : "Continue with Google"}
          </motion.button>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600 font-medium">
              {error}
            </p>
          )}

          <p className="mt-6 max-w-md text-sm sm:text-base text-slate-600 leading-relaxed">
            You get <span className="font-semibold text-indigo-600">50 FREE credits</span>{" "}
            to create exam notes, project notes, charts, graphs and download
            clean PDFs — instantly using AI.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Start with 50 free credits • Upgrade anytime • Instant access
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Feature
            icon="🎁"
            title="50 Free Credits"
            des="Start with 50 free credits to generate notes without paying."
          />
          <Feature
            icon="📘"
            title="Exam Notes"
            des="High-yield, revision-ready, exam-oriented notes."
          />
          <Feature
            icon="📂"
            title="Project Notes"
            des="Well-structured documentation for assignments & projects."
          />
          <Feature
            icon="📊"
            title="Charts & Graphs"
            des="Auto-generated diagrams, charts and flow graphs."
          />
          <Feature
            icon="⬇️"
            title="Free PDF Download"
            des="Download clean, printable PDFs instantly."
          />
        </div>
      </main>
    </div>
  );
};

function Feature({ icon, title, des }) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 240, damping: 20 }}
      className="rounded-2xl p-5 bg-linear-to-br from-white via-[#f8faff] to-[#eef2ff] border border-white shadow-[0_14px_34px_rgba(148,163,184,0.22)] text-slate-800"
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{title}</h3>
      <p className="text-slate-500 text-xs leading-relaxed">{des}</p>
    </motion.div>
  );
}

export default Auth;
