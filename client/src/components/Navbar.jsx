import { AnimatePresence, motion } from "motion/react";
import logo from "../assets/logo.png";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { setUserData } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../services/api";
import { useToast } from "../context/ToastContext";

const Navbar = () => {
  const { userData } = useSelector((state) => state.user);
  const [showCredits, setShowCredits] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const credits = userData?.user?.credits ?? 0;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSignOut = async () => {
    try {
      await logoutUser();
      dispatch(setUserData(null));
      navigate("/auth");
    } catch (error) {
      showToast(error.message || "Failed to sign out", "error");
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 pt-5"
    >
      <div className="rounded-2xl bg-white/85 backdrop-blur-xl border border-white shadow-[0_10px_35px_rgba(148,163,184,0.22)] flex items-center justify-between px-5 sm:px-7 py-3.5">
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <img
            src={logo}
            alt="Notely"
            className="w-8 h-8 rounded-lg object-contain"
          />
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-slate-900">
              Note<span className="text-indigo-500">ly</span>
            </span>
            <span className="hidden sm:block text-[10px] text-slate-500 -mt-0.5">
              Capture ideas, effortlessly
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 relative">
          <div className="relative">
            <motion.button
              type="button"
              onClick={() => {
                setShowCredits(!showCredits);
                setShowProfile(false);
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/80 text-slate-800 text-xs font-semibold shadow-sm cursor-pointer"
            >
              <span className="text-sm">💠</span>
              <span>{credits}</span>
              <span className="ml-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-slate-900 text-white text-[10px] font-bold leading-none">
                +
              </span>
            </motion.button>
            <AnimatePresence>
              {showCredits && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 8, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-[0_20px_50px_rgba(148,163,184,0.35)] p-4 text-slate-800"
                >
                  <h4 className="font-semibold text-sm mb-1">Buy Credits</h4>
                  <p className="text-xs text-slate-500 mb-3">
                    Use credits to generate AI Notes, diagrams & PDFs.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCredits(false);
                      navigate("/pricing");
                    }}
                    className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
                  >
                    Buy More Credits
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <motion.button
              type="button"
              onClick={() => {
                setShowProfile(!showProfile);
                setShowCredits(false);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              aria-label="User menu"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/95 border border-slate-200/80 text-slate-700 text-xs font-semibold shadow-sm cursor-pointer"
            >
              {userData?.user?.name?.slice(0, 1).toUpperCase() || "U"}
            </motion.button>
            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 8, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-[0_20px_50px_rgba(148,163,184,0.35)] p-2 text-slate-800"
                >
                  <MenuItem
                    text="New Notes"
                    onClick={() => {
                      setShowProfile(false);
                      navigate("/notes");
                    }}
                  />
                  <MenuItem
                    text="History"
                    onClick={() => {
                      setShowProfile(false);
                      navigate("/history");
                    }}
                  />
                  <div className="h-px bg-slate-100 my-1" />
                  <MenuItem text="Sign out" red onClick={handleSignOut} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

function MenuItem({ onClick, text, red }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors rounded-xl cursor-pointer ${
        red
          ? "text-red-600 hover:bg-red-50"
          : "text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700"
      }`}
    >
      {text}
    </button>
  );
}

export default Navbar;
