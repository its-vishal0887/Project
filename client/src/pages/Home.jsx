import Navbar from "../components/Navbar";
import { motion } from "motion/react";
import img from "../assets/img1.jpg";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-hidden bg-linear-to-br from-[#f8f9fd] via-[#f3f6fc] to-[#eaeffe] text-slate-900">
      <Navbar />

      {/* HERO SECTION */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 pt-14 sm:pt-20 pb-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, x: -35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-tight bg-linear-to-r from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent">
              Learn More.
              <br />
              Write Less.
              <br />
              Achieve More.
            </h1>
            <p className="mt-5 max-w-md text-sm sm:text-base text-slate-500 leading-relaxed">
              Generate exam-focused notes, project documentation, flow diagrams
              and revision-ready content using AI - faster, cleaner and smarter
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={() => navigate("/notes")}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="mt-8 px-7 py-3 rounded-xl bg-linear-to-b from-white to-[#eef2ff] border border-white text-slate-800 font-semibold text-sm shadow-[0_12px_28px_rgba(148,163,184,0.32)] hover:shadow-[0_16px_34px_rgba(99,102,241,0.2)] transition cursor-pointer"
          >
            Get Started
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -4 }}
          className="flex justify-center lg:justify-end"
        >
          <div className="rounded-2xl bg-white p-3 sm:p-4 border border-white shadow-[0_18px_45px_rgba(148,163,184,0.24)] overflow-hidden max-w-lg w-full">
            <img
              src={img}
              alt="Students studying with Notely"
              className="w-full h-auto rounded-xl object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-14 sm:py-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Feature
          icon="📘"
          title="Exam Notes"
          des="High-yield exam-oriented notes with revision points."
        />
        <Feature
          icon="📂"
          title="Project Notes"
          des="Well-structured content for assignments and projects."
        />
        <Feature
          icon="📊"
          title="Diagrams"
          des="Auto-generated visual diagrams for clarity."
        />
        <Feature
          icon="⬇️"
          title="PDF Download"
          des="Download clean, printable PDFs instantly."
        />
      </section>

      <Footer />
    </div>
  );
};

function Feature({ icon, title, des }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 240, damping: 20 }}
      className="rounded-2xl p-5 bg-linear-to-br from-white via-[#f8faff] to-[#eef2ff] border border-white shadow-[0_14px_34px_rgba(148,163,184,0.22)] text-slate-800"
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{title}</h3>
      <p className="text-slate-500 text-xs leading-relaxed">{des}</p>
    </motion.div>
  );
}

export default Home;
