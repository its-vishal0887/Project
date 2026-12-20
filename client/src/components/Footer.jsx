import { motion } from "motion/react";
import logo from "../assets/logo.png";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { logoutUser } from "../services/api";
import { useToast } from "../context/ToastContext";

const Footer = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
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
    <motion.footer
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 pb-8 pt-10"
    >
      <div className="rounded-2xl bg-linear-to-br from-white/95 via-[#f8faff]/95 to-[#eef2ff]/95 backdrop-blur-xl border border-white px-7 sm:px-10 py-8 shadow-[0_18px_45px_rgba(148,163,184,0.22)]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="flex flex-col gap-3">
            <div
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <img
                src={logo}
                alt="Notely logo"
                className="h-8 w-8 rounded-lg object-contain"
              />
              <div className="leading-tight">
                <span className="block text-lg font-bold tracking-tight text-slate-900">
                  Note<span className="text-indigo-500">ly</span>
                </span>
                <span className="block text-[10px] text-slate-500 -mt-0.5">
                  Capture ideas, effortlessly
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Notely AI helps students generate exam-focused notes, revision
              material, diagrams, and printable PDFs using AI.
            </p>
          </div>

          <div className="md:mx-auto">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-700">
              <li
                onClick={() => navigate("/notes")}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Notes
              </li>
              <li
                onClick={() => navigate("/history")}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                History
              </li>
              <li
                onClick={() => navigate("/pricing")}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Pricing
              </li>
            </ul>
          </div>

          <div className="md:mx-auto">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Support &amp; Account
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-700">
              <li
                onClick={() => navigate("/auth")}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Sign in
              </li>
              <li
                onClick={handleSignOut}
                className="hover:text-red-600 transition-colors cursor-pointer"
              >
                Sign out
              </li>
              <li>
                <a
                  href="mailto:support@notely.app"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Email support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="my-5 h-px bg-slate-200/60" />
        <p className="text-center text-[11px] text-slate-400">
          &copy; {new Date().getFullYear()} Notely. All rights reserved.
        </p>
      </div>
    </motion.footer>
  );
};

export default Footer;
