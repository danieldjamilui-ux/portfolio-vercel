import { useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Github,
  Globe,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ImageWithFallback } from "./figma/ImageWithFallback";

type ProjectType = "web" | "app";

interface Project {
  id: number;
  title: string;
  type: ProjectType;
  image: string;
  link?: string;
  github?: string;
  featured?: boolean;
}

// Label, ikon, dan warna untuk tiap jenis proyek. Nama kelas ditulis lengkap agar terbaca Tailwind
const TYPE_META: Record<
  ProjectType,
  { label: string; linkLabel: string; icon: LucideIcon; className: string }
> = {
  web: {
    label: "Website",
    linkLabel: "Buka Website",
    icon: Globe,
    className: "border-amber-300/50 bg-amber-300/10 text-amber-300",
  },
  app: {
    label: "Mobile App",
    linkLabel: "Lihat Demo",
    icon: Smartphone,
    className: "border-red-500/50 bg-red-500/10 text-red-400",
  },
};

const projects: Project[] = [
  {
    id: 1,
    title: "Website Portfolio",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1768493268/59_c_pad_ar_16_9_nyrone.png",
    link: "https://danieldjamilui-ux.github.io/Portofolio/",
    github: "https://github.com/danieldjamilui-ux/Portofolio.git",
    featured: true,
  },
  {
    id: 2,
    title: "Livestock Information System Mobile Application",
    type: "app",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1768493839/36_c_pad_w_1000_h_500_qikxno.png",
    link: "https://youtu.be/HvnXUIPtbyM",
    github:
      "https://github.com/danieldjamilui-ux/project/tree/c9e84f9d7bb70ebbbb3690c61e3d9625545e4bf2/aplikasi%20sistem%20dinas%20peternakan",
  },
  {
    id: 3,
    title:
      "The Best Skincare Recommendation Website for Women Based on Skin Concerns",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001292/Cuplikan_layar_2026-12-23_134009_wnxsz1.png",
    github:
      "https://github.com/danieldjamilui-ux/Stand_website_ITEXPO/tree/d6c72ffd687113a0f4c18be0c83a8854e958a7bb/SPK-Skincare",
  },
  {
    id: 4,
    title: "Multi-Category E-Commerce / Online Shopping Marketplace Website",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001291/Cuplikan_layar_2026-12-23_133727_ec4hc1.png",
    github:
      "https://github.com/danieldjamilui-ux/Stand_website_ITEXPO/tree/d6c72ffd687113a0f4c18be0c83a8854e958a7bb/toko_pro",
  },
  {
    id: 5,
    title:
      "Expert System Website for Eye Disease Diagnosis to Assist in Patient Medical Analysis",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001291/Cuplikan_layar_2026-12-23_134240_pxbggr.png",
    github:
      "https://github.com/danieldjamilui-ux/Stand_website_ITEXPO/tree/d6c72ffd687113a0f4c18be0c83a8854e958a7bb/SP-PenyakitMata",
  },
  {
    id: 6,
    title:
      "Weather and Climate Pattern Analysis Dashboard for Ternate City using the K-Means Clustering Method and Streamlit",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001701/Cuplikan_layar_2026-12-23_135631_ofrc1o.png",
  },
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Gaya dasar tombol aksi. Tinggi minimum 44px agar mudah ditekan dengan jari
const actionBase =
  "touch-manipulation inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900";

function useResponsiveDevice() {
  const [device, setDevice] = useState(() => {
    if (typeof window === "undefined") return { isMobile: false, canHover: false };
    return {
      isMobile: window.matchMedia("(max-width: 767px)").matches,
      canHover: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    };
  });

  useEffect(() => {
    const mobileMq = window.matchMedia("(max-width: 767px)");
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () =>
      setDevice({ isMobile: mobileMq.matches, canHover: hoverMq.matches });
    mobileMq.addEventListener("change", update);
    hoverMq.addEventListener("change", update);
    return () => {
      mobileMq.removeEventListener("change", update);
      hoverMq.removeEventListener("change", update);
    };
  }, []);

  return device;
}

export function Projects() {
  const reduce = useReducedMotion();
  const { isMobile, canHover } = useResponsiveDevice();
  const sectionRef = useRef<HTMLElement>(null);

  // State efek sentuh instan di HP (menampilkan riak cahaya & sorotan saat kartu di-tap)
  const [tappedCard, setTappedCard] = useState<{
    id: number;
    x: number;
    y: number;
  } | null>(null);
  const tapTimerRef = useRef<number | null>(null);

  // Parallax cahaya latar saat user men-scroll melewati bagian Projects
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], [-80, 120]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.3, 0.8, 1], [0.2, 1, 1, 0.2]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  const triggerCardTap = (
    id: number,
    el: HTMLElement | null,
    point: { x: number; y: number }
  ) => {
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (el) {
      const rect = el.getBoundingClientRect();
      const x = point.x - (rect.left + window.scrollX);
      const y = point.y - (rect.top + window.scrollY);
      setTappedCard({ id, x, y });
    } else {
      setTappedCard({ id, x: 160, y: 120 });
    }
  };

  const releaseCardTap = (immediate = false) => {
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (immediate) {
      setTappedCard(null);
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      setTappedCard(null);
    }, 320);
  };

  return (
    <section
      ref={sectionRef}
      id="proyek"
      className="relative bg-neutral-950 text-white overflow-hidden py-20 scroll-mt-20"
    >
      {/* Background: cahaya merah lembut bergerak mengikuti scroll */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          style={reduce ? undefined : { y: glowY, opacity: glowOpacity }}
          className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-red-700/15 rounded-full blur-[140px]"
        />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      </div>

      {/* Membatasi lebar maksimal agar rapi di layar desktop lebar */}
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        {/* Header: teranimasi menarik saat di-scroll */}
        <div className="relative pt-10 mb-14 text-center flex flex-col items-center">
          {/* Garis batas atas menggambar dari tengah */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: isMobile ? 0.6 : 0.85, ease: EASE_OUT }}
            className="absolute top-0 inset-x-0 h-px origin-center bg-white/10"
          />

          {/* Glow halus di belakang judul */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
            className="pointer-events-none absolute -top-4 w-72 h-24 bg-gradient-to-r from-red-600/20 via-amber-500/15 to-red-600/20 blur-2xl rounded-full"
          />

          <motion.span
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.06, duration: 0.55, ease: EASE_OUT }}
            className="relative inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-red-500/30 text-[11px] font-bold uppercase tracking-[0.28em] text-red-400 mb-4"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-red-500 to-amber-400" />
            Showcase
          </motion.span>

          <motion.h2
            initial={
              reduce
                ? false
                : { opacity: 0, y: isMobile ? 18 : 26, scale: 0.97 }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.14, duration: isMobile ? 0.55 : 0.75, ease: EASE_OUT }}
            className="relative text-3xl sm:text-4xl md:text-6xl font-black uppercase tracking-tight bg-gradient-to-r from-white via-red-200 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(239,68,68,0.18)]"
          >
            Web and app projects
          </motion.h2>

          {/* Garis gradien simetris di bawah judul menggambar dari tengah */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { scaleX: 0, opacity: 0 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: 0.25, duration: 0.7, ease: EASE_OUT }}
            className="mt-5 h-[3px] w-28 origin-center rounded-full bg-gradient-to-r from-transparent via-red-500 to-amber-400"
          />
        </div>

        {/* Grid 2 kolom: animasi masuk 3D halus saat scroll + responsif instan saat disentuh di HP */}
        <div
          style={{ perspective: 1000 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
        >
          {projects.map((project, index) => {
            const meta = TYPE_META[project.type];
            const hasLinks = Boolean(project.link || project.github);
            const colDelay = isMobile ? 0 : (index % 2) * 0.12;
            const isTapped = tappedCard?.id === project.id;

            return (
              <motion.article
                key={project.id}
                initial={
                  reduce
                    ? false
                    : {
                        opacity: 0,
                        y: isMobile ? 28 : 42,
                        rotateX: isMobile ? 6 : 10,
                        scale: 0.96,
                      }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                  rotateX: 0,
                  scale: 1,
                  transition: {
                    duration: isMobile ? 0.55 : 0.75,
                    delay: colDelay,
                    ease: EASE_OUT,
                  },
                }}
                viewport={{ once: true, amount: isMobile ? 0.05 : 0.15 }}
                whileHover={
                  canHover && !reduce
                    ? { y: -6, transition: { duration: 0.25, delay: 0 } }
                    : undefined
                }
                whileTap={
                  reduce
                    ? undefined
                    : { scale: 0.985, transition: { duration: 0.1, delay: 0 } }
                }
                onTapStart={(e, info) =>
                  triggerCardTap(project.id, e.currentTarget as HTMLElement | null, info.point)
                }
                onTap={() => releaseCardTap(false)}
                onTapCancel={() => releaseCardTap(true)}
                className="group relative flex flex-col touch-manipulation"
              >
                {/* Glow merah saat hover (desktop) atau disentuh (HP) */}
                <div
                  className={`absolute -inset-1 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl blur-xl transition-opacity duration-300 ${
                    isTapped
                      ? "opacity-30"
                      : "opacity-0 group-hover:opacity-20 group-active:opacity-30"
                  }`}
                />

                <div
                  className={`relative bg-neutral-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border transition-colors duration-200 h-full flex flex-col ${
                    isTapped
                      ? "border-red-500/70"
                      : "border-white/10 group-hover:border-red-600/50 group-active:border-red-500/70"
                  }`}
                >
                  {/* Riak cahaya instan di titik sentuhan jari pada HP */}
                  {isTapped && tappedCard && !reduce && (
                    <motion.span
                      aria-hidden
                      initial={{ opacity: 0.45, scale: 0.2 }}
                      animate={{ opacity: 0, scale: 2.2 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      style={{
                        left: tappedCard.x,
                        top: tappedCard.y,
                        background:
                          "radial-gradient(circle, rgba(239,68,68,0.35) 0%, rgba(245,158,11,0.12) 45%, transparent 70%)",
                      }}
                      className="pointer-events-none absolute z-30 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                  )}

                  {/* Gambar proyek: terbuka dengan tirai halus saat di-scroll, merespons sentuhan di HP */}
                  <div className="relative aspect-[16/9] w-full bg-neutral-950/90 overflow-hidden border-b border-white/5 flex items-center justify-center p-2">
                    <motion.div
                      initial={
                        reduce
                          ? false
                          : {
                              clipPath: "inset(0% 0% 100% 0%)",
                              scale: 1.07,
                              opacity: 0.4,
                            }
                      }
                      whileInView={{
                        clipPath: "inset(0% 0% 0% 0%)",
                        scale: 1,
                        opacity: 1,
                        transition: {
                          delay: colDelay + (isMobile ? 0.08 : 0.14),
                          duration: isMobile ? 0.55 : 0.8,
                          ease: EASE_OUT,
                        },
                      }}
                      viewport={{ once: true, amount: isMobile ? 0.05 : 0.15 }}
                      className="w-full h-full"
                    >
                      <ImageWithFallback
                        src={project.image}
                        alt={project.title}
                        className={`w-full h-full object-contain transition-transform duration-300 rounded-lg ${
                          isTapped
                            ? "scale-[1.03]"
                            : "group-hover:scale-105 group-active:scale-[1.03]"
                        }`}
                      />
                    </motion.div>
                  </div>

                  {/* Info proyek: masuk menyusul halus saat di-scroll */}
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: colDelay + (isMobile ? 0.14 : 0.22),
                        duration: isMobile ? 0.45 : 0.65,
                        ease: EASE_OUT,
                      },
                    }}
                    viewport={{ once: true, amount: isMobile ? 0.05 : 0.15 }}
                    className="flex-1 flex flex-col p-6 md:p-7"
                  >
                    <span
                      className={`mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${meta.className}`}
                    >
                      <meta.icon className="w-3 h-3" />
                      {meta.label}
                    </span>

                    <h3
                      className={`text-xl font-bold transition-colors line-clamp-2 ${
                        isTapped
                          ? "text-red-400"
                          : "text-white group-hover:text-red-500 group-active:text-red-400"
                      }`}
                    >
                      {project.link ? (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="touch-manipulation underline decoration-red-500/40 underline-offset-4 hover:decoration-red-500 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h3>

                    {/* Tombol aksi: selalu tampil & responsif instan saat disentuh */}
                    {hasLinks && (
                      <div className="mt-auto pt-5 flex flex-wrap gap-3">
                        {project.link && (
                          <motion.a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileTap={{
                              scale: 0.94,
                              transition: { duration: 0.1, delay: 0 },
                            }}
                            aria-label={`${meta.linkLabel}: ${project.title}`}
                            className={`${actionBase} bg-red-600 text-white hover:bg-red-500 active:bg-red-700 shadow-lg shadow-red-900/40`}
                          >
                            <ExternalLink className="w-4 h-4 shrink-0" />
                            {meta.linkLabel}
                          </motion.a>
                        )}

                        {project.github && (
                          <motion.a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileTap={{
                              scale: 0.94,
                              transition: { duration: 0.1, delay: 0 },
                            }}
                            aria-label={`Lihat kode GitHub: ${project.title}`}
                            className={`${actionBase} border border-white/20 text-white hover:border-red-500/60 hover:bg-white/5 active:border-red-500 active:bg-white/15`}
                          >
                            <Github className="w-4 h-4 shrink-0" />
                            GitHub
                          </motion.a>
                        )}
                      </div>
                    )}
                  </motion.div>

                  {/* Garis merah di bawah kartu: menyala saat hover (desktop) maupun disentuh (HP) */}
                  <div
                    className={`h-1 bg-gradient-to-r from-red-600 via-red-500 to-amber-500 transform transition-transform duration-300 origin-left ${
                      isTapped
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100 group-active:scale-x-100"
                    }`}
                  />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
