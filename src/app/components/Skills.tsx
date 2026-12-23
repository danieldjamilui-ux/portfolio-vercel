import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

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

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function useResponsiveDevice() {
  const [device, setDevice] = useState(() => {
    if (typeof window === "undefined") {
      return { isMobile: false, isTablet: false, canHover: false };
    }
    return {
      isMobile: window.matchMedia("(max-width: 639px)").matches,
      isTablet: window.matchMedia("(min-width: 640px) and (max-width: 1023px)").matches,
      canHover: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    };
  });

  useEffect(() => {
    const mobileMq = window.matchMedia("(max-width: 639px)");
    const tabletMq = window.matchMedia("(min-width: 640px) and (max-width: 1023px)");
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () =>
      setDevice({
        isMobile: mobileMq.matches,
        isTablet: tabletMq.matches,
        canHover: hoverMq.matches,
      });
    mobileMq.addEventListener("change", update);
    tabletMq.addEventListener("change", update);
    hoverMq.addEventListener("change", update);
    return () => {
      mobileMq.removeEventListener("change", update);
      tabletMq.removeEventListener("change", update);
      hoverMq.removeEventListener("change", update);
    };
  }, []);

  return device;
}

export function Skills() {
  const reduce = useReducedMotion();
  const { isMobile, isTablet, canHover } = useResponsiveDevice();
  const sectionRef = useRef<HTMLElement>(null);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);
  const tapTimerRef = useRef<number | null>(null);

  // Jumlah kolom aktif agar jeda animasi mengikuti baris layar (2 di HP, 3 di tablet, 4 di desktop)
  const cols = isMobile ? 2 : isTablet ? 3 : 4;

  // Parallax cahaya latar saat user men-scroll melewati bagian Tools
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], [-60, 100]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.2, 1, 1, 0.2]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleTapStart = (idx: number) => {
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    setTappedIndex(idx);
  };

  const handleTapEnd = (immediate = false) => {
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (immediate) {
      setTappedIndex(null);
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      setTappedIndex(null);
    }, 280);
  };

  return (
    <section
      ref={sectionRef}
      id="keahlian"
      className="relative bg-neutral-950 text-white overflow-hidden py-24 scroll-mt-24"
    >
      {/* Background decoration bergerak halus saat scroll */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          style={reduce ? undefined : { y: glowY, opacity: glowOpacity }}
          className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-red-700/15 rounded-full blur-[140px]"
        />
      </div>

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Header rata tengah: masuk & keluar saat di-scroll */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: isMobile ? 16 : 26, scale: 0.97 }}
          whileInView={
            reduce
              ? undefined
              : {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: {
                    duration: isMobile ? 0.45 : 0.65,
                    ease: EASE_OUT,
                  },
                }
          }
          viewport={{ once: false, amount: isMobile ? 0.08 : 0.2 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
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

        {/* Grid kartu minimalis: animasi masuk & keluar per kartu, responsif di HP */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {tools.map((tool, index) => {
            const colDelay = (index % cols) * (isMobile ? 0.04 : 0.055);
            const isTapped = tappedIndex === index;

            return (
              <motion.div
                key={`${tool.category}-${tool.name}`}
                initial={
                  reduce
                    ? false
                    : {
                        opacity: 0,
                        y: isMobile ? 18 : 26,
                        scale: 0.94,
                      }
                }
                whileInView={
                  reduce
                    ? undefined
                    : {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        transition: {
                          duration: isMobile ? 0.4 : 0.52,
                          delay: colDelay,
                          ease: EASE_OUT,
                        },
                      }
                }
                viewport={{ once: false, amount: isMobile ? 0.04 : 0.12 }}
                transition={{ duration: 0.28, delay: 0, ease: EASE_OUT }}
                whileHover={
                  canHover && !reduce
                    ? { y: -4, transition: { duration: 0.2, delay: 0 } }
                    : undefined
                }
                whileTap={
                  reduce
                    ? undefined
                    : { scale: 0.96, transition: { duration: 0.1, delay: 0 } }
                }
                onTapStart={() => handleTapStart(index)}
                onTap={() => handleTapEnd(false)}
                onTapCancel={() => handleTapEnd(true)}
                className={`group touch-manipulation relative bg-neutral-900/70 border rounded-xl p-4 sm:p-6 min-h-[120px] sm:min-h-[136px] flex flex-col justify-between transition-colors duration-200 select-none ${
                  isTapped
                    ? "border-red-500/70 bg-neutral-900"
                    : "border-white/10 hover:border-red-500/50 hover:bg-neutral-900 active:border-red-500/70 active:bg-neutral-900"
                }`}
              >
                {/* Glow halus saat hover (desktop) atau disentuh (HP) */}
                <div
                  className={`pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br transition-all duration-200 ${
                    isTapped
                      ? "from-red-600/15 via-transparent to-amber-500/10"
                      : "from-red-600/0 via-transparent to-amber-500/0 group-hover:from-red-600/10 group-hover:to-amber-500/5 group-active:from-red-600/15 group-active:to-amber-500/10"
                  }`}
                />

                <span
                  className={`relative text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                    isTapped
                      ? "text-red-400"
                      : "text-neutral-400 group-hover:text-red-400 group-active:text-red-400"
                  }`}
                >
                  {tool.category}
                </span>

                <h3 className="relative text-lg sm:text-2xl font-bold text-white leading-snug mt-4 break-words">
                  {tool.name}
                </h3>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
