import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { useInView } from "./hooks/useInView";

type ToolCategory = "DESIGN" | "CODE" | "DATA" | "MOBILE" | "WEBSITE" | "AI";

interface ToolItem {
  name: string;
  category: ToolCategory;
}

const tools: ToolItem[] = [
  { name: "Figma", category: "DESIGN" },
  { name: "Canva", category: "DESIGN" },
  { name: "VS Code", category: "CODE" },
  { name: "phpMyAdmin", category: "CODE" },
  { name: "HTML/CSS", category: "CODE" },
  { name: "Python", category: "CODE" },
  { name: "Git / GitHub", category: "CODE" },
  { name: "JavaScript", category: "CODE" },
  { name: "Flutter", category: "MOBILE" },
  { name: "Streamlit", category: "WEBSITE" },
  { name: "MySQL", category: "DATA" },
  { name: "Firebase", category: "DATA" },
  { name: "SQLite", category: "DATA" },
  { name: "ChatGPT", category: "AI" },
  { name: "Claude", category: "AI" },
  { name: "Gemini", category: "AI" },
];

// Jika deteksi scroll tidak berjalan, konten tetap ditampilkan setelah waktu ini
const FALLBACK_SHOW_MS = 2000;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function Skills() {
  const { ref, inView } = useInView({ threshold: 0.1 });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), FALLBACK_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const show = inView || timedOut ? "visible" : "hidden";

  return (
    <section
      id="keahlian"
      className="relative bg-neutral-950 text-white overflow-hidden py-24 scroll-mt-24"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-red-700/10 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10" ref={ref}>
        {/* Header rata tengah */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate={show}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto text-center mb-12 border-t border-white/10 pt-8"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
            Tools I use to build and design
          </h2>
          <p className="text-neutral-400 text-base md:text-lg leading-relaxed">
            A mix of creative, AI-assisted, and technical workflows used across
            design, product thinking, and software development.
          </p>
        </motion.div>

        {/* Grid kartu minimalis */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {tools.map((tool, index) => (
            <motion.div
              key={`${tool.category}-${tool.name}`}
              variants={fadeUp}
              initial="hidden"
              animate={show}
              transition={{ duration: 0.4, delay: index * 0.04 }}
              className="group relative bg-neutral-900/70 border border-white/10 rounded-xl p-6 min-h-[136px] flex flex-col justify-between transition-colors duration-300 hover:border-red-500/50 hover:bg-neutral-900"
            >
              {/* Glow halus saat hover */}
              <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-red-600/0 via-transparent to-amber-500/0 group-hover:from-red-600/10 group-hover:to-amber-500/5 transition-all duration-300" />

              <span className="relative text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400 group-hover:text-red-400 transition-colors">
                {tool.category}
              </span>

              <h3 className="relative text-xl sm:text-2xl font-bold text-white leading-snug mt-4">
                {tool.name}
              </h3>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}