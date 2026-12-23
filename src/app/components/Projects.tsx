import { useEffect, useState } from "react";
import {
  ExternalLink,
  Github,
  Globe,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useInView } from "./hooks/useInView";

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
    title: "The Best Skincare Recommendation Website for Women Based on Skin Concerns",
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
    title: "Expert System Website for Eye Disease Diagnosis to Assist in Patient Medical Analysis",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001291/Cuplikan_layar_2026-12-23_134240_pxbggr.png",
    github:
      "https://github.com/danieldjamilui-ux/Stand_website_ITEXPO/tree/d6c72ffd687113a0f4c18be0c83a8854e958a7bb/SP-PenyakitMata",
  },
  {
    id: 6,
    title: "Weather and Climate Pattern Analysis Dashboard for Ternate City using the K-Means Clustering Method and Streamlit",
    type: "web",
    image:
      "https://res.cloudinary.com/ddmlcj32g/image/upload/v1798001701/Cuplikan_layar_2026-12-23_135631_ofrc1o.png",
  },
];

// Jika deteksi scroll tidak berjalan, konten tetap ditampilkan setelah waktu ini
const FALLBACK_SHOW_MS = 2000;

const headerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

// Gaya dasar tombol aksi. Tinggi minimum 44px agar mudah ditekan dengan jari
const actionBase =
  "inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900";

export function Projects() {
  const { ref, inView } = useInView({ threshold: 0.1 });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), FALLBACK_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const show = (inView || timedOut) ? "visible" : "hidden";

  return (
    <section
      id="proyek"
      className="relative bg-neutral-950 text-white overflow-hidden py-20 scroll-mt-20"
    >
      {/* Background: cahaya merah lembut */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-red-700/10 rounded-full blur-[140px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      </div>

      {/* Membatasi lebar maksimal agar rapi di layar desktop lebar */}
      <div className="max-w-6xl mx-auto px-6 relative z-10" ref={ref}>
        {/* Header: rata tengah dengan gradien & aksen garis */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          animate={show}
          transition={{ duration: 0.6 }}
          className="relative border-t border-white/10 pt-10 mb-14 text-center flex flex-col items-center"
        >
          {/* Glow halus di belakang judul */}
          <div className="pointer-events-none absolute -top-4 w-72 h-24 bg-gradient-to-r from-red-600/20 via-amber-500/15 to-red-600/20 blur-2xl rounded-full" />

          <span className="relative inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-red-500/30 text-[11px] font-bold uppercase tracking-[0.28em] text-red-400 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-red-500 to-amber-400" />
            Showcase
          </span>

          <h2 className="relative text-3xl sm:text-4xl md:text-6xl font-black uppercase tracking-tight bg-gradient-to-r from-white via-red-200 to-amber-400 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(239,68,68,0.18)]">
            Web and app projects
          </h2>

          {/* Garis gradien simetris di bawah judul */}
          <div className="mt-5 h-[3px] w-28 rounded-full bg-gradient-to-r from-transparent via-red-500 to-amber-400" />
        </motion.div>

        {/* Grid 2 kolom yang seimbang */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {projects.map((project, index) => {
            const meta = TYPE_META[project.type];
            const hasLinks = Boolean(project.link || project.github);

            return (
              <motion.article
                key={project.id}
                variants={cardVariants}
                initial="hidden"
                animate={show}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -6 }}
                className="group relative flex flex-col"
              >
                {/* Glow merah saat hover (desktop) */}
                <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500" />

                <div className="relative bg-neutral-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/10 group-hover:border-red-600/50 transition-colors duration-300 h-full flex flex-col">
                  {/* Gambar proyek: object-contain agar gambar tidak terpotong */}
                  <div className="relative aspect-[16/9] w-full bg-neutral-950/90 overflow-hidden border-b border-white/5 flex items-center justify-center p-2">
                    <ImageWithFallback
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 rounded-lg"
                    />
                  </div>

                  {/* Info proyek: label jenis, judul, lalu tombol aksi yang selalu terlihat */}
                  <div className="flex-1 flex flex-col p-6 md:p-7">
                    <span
                      className={`mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${meta.className}`}
                    >
                      <meta.icon className="w-3 h-3" />
                      {meta.label}
                    </span>

                    <h3 className="text-xl font-bold text-white group-hover:text-red-500 transition-colors line-clamp-2">
                      {project.link ? (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-red-500/40 underline-offset-4 hover:decoration-red-500 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h3>

                    {/* Tombol aksi: selalu tampil di HP maupun desktop */}
                    {hasLinks && (
                      <div className="mt-auto pt-5 flex flex-wrap gap-3">
                        {project.link && (
                          <motion.a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileTap={{ scale: 0.97 }}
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
                            whileTap={{ scale: 0.97 }}
                            aria-label={`Lihat kode GitHub: ${project.title}`}
                            className={`${actionBase} border border-white/20 text-white hover:border-red-500/60 hover:bg-white/5 active:bg-white/10`}
                          >
                            <Github className="w-4 h-4 shrink-0" />
                            GitHub
                          </motion.a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Garis merah di bawah kartu (desktop) */}
                  <div className="h-1 bg-gradient-to-r from-red-600 via-red-500 to-amber-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
