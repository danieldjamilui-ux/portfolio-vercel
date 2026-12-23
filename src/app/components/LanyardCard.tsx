import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Maximize2,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'About', href: '#tentang' },
  { label: 'Project', href: '#proyek' },
  { label: 'Tools', href: '#keahlian' },
  { label: 'Contact', href: '#kontak' },
];

// Wajib PNG tanpa latar (hasil remove.bg)
const PHOTO_URL =
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797923100/pasfoto_shqqrz.png';

// Link CV (Google Drive)
const CV_URL =
  'https://drive.google.com/drive/folders/1mfwhtTxYWpuZYLbIud5pMf1GeKgeWVf0?usp=sharing';

// Teks judul. Layout dan animasinya menyesuaikan panjang teks, jadi aman diganti kapan saja
const TITLE_TEXT = 'Designing and engineering smart digital experiences from concept to code.';
const TITLE_WORDS = TITLE_TEXT.split(' ');
const TITLE_FONT = "'Anton', Impact, 'Haettenschweiler', sans-serif";

// Foto-foto untuk bingkai Publication Design (berganti otomatis)
const GALLERY_URLS = [
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/SaveClip.App_567209305_17878506753419763_2777383329348200980_n_ilft50.webp',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/WhatsApp_Image_2026-12-23_at_02.10.41_3_yckzeq.jpg',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/SaveClip.App_572160290_17880539412419763_9119543233793021398_n_xvjx61.jpg',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/SaveClip.App_571887553_17879397249419763_2020266878139690227_n_dpx4bn.jpg',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/SaveClip.App_575629816_17880381537419763_2576424300658641760_n_pxcesy.webp',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997322/SaveClip.App_567423143_17878661532419763_1402249414627526942_n_se8cdf.webp',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997322/WhatsApp_Image_2026-12-23_at_12.29.12_xstsow.jpg',
  'https://res.cloudinary.com/ddmlcj32g/image/upload/v1797997321/SaveClip.App_572887498_17879826501419763_5720339254991591177_n_kuelnv.webp',
];

// Warna cahaya latar yang bergantian agar tiap foto punya nuansa berbeda
const GLOW_PRESETS = [
  'radial-gradient(circle at 50% 35%, rgba(220,38,38,0.32), rgba(10,10,12,0.96) 72%)',
  'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.14), rgba(0,0,0,0.95) 72%)',
  'radial-gradient(circle at 50% 38%, rgba(245,158,11,0.26), rgba(10,10,12,0.96) 72%)',
];

const pad = (n: number) => String(n).padStart(2, '0');

const EDIT_GALLERY = GALLERY_URLS.map((src, i) => ({
  src,
  title: `Edition #${pad(i + 1)}`,
  tag: `${pad(i + 1)} / ${pad(GALLERY_URLS.length)}`,
  filter: 'contrast(1.08) saturate(1.05)',
  glow: GLOW_PRESETS[i % GLOW_PRESETS.length],
}));

const SLIDE_INTERVAL_MS = 4000;

// Efek foto hero: hitam putih, kontras tinggi, dan tepi terang tipis
const PHOTO_FILTER = [
  'grayscale(1)',
  'contrast(1.5)',
  'brightness(1.05)',
  'drop-shadow(0 0 1px rgba(255,255,255,0.7))',
  'drop-shadow(0 30px 40px rgba(0,0,0,0.8))',
].join(' ');

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

type Offset = { x?: number; y?: number };
type Device = { isMobile: boolean; canHover: boolean };

function readDevice(): Device {
  if (typeof window === 'undefined') return { isMobile: false, canHover: false };
  return {
    isMobile: window.matchMedia('(max-width: 767px)').matches,
    canHover: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  };
}

// Mengikuti ukuran layar dan jenis input (mouse atau sentuh).
// Nilai awal dibaca langsung agar efek scroll memakai ukuran yang benar sejak awal.
function useDevice(): Device {
  const [device, setDevice] = useState<Device>(readDevice);

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    const hoverMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setDevice(readDevice());
    mobileMq.addEventListener('change', update);
    hoverMq.addEventListener('change', update);
    return () => {
      mobileMq.removeEventListener('change', update);
      hoverMq.removeEventListener('change', update);
    };
  }, []);

  return device;
}

// Memuat font Anton dari Google Fonts, hanya sekali
function ensureAntonFont() {
  if (document.getElementById('anton-font')) return;
  const link = document.createElement('link');
  link.id = 'anton-font';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap';
  document.head.appendChild(link);
}

// Mencegah klik di dalam bingkai ikut membuka pratinjau
const stopClick = (e: React.MouseEvent) => e.stopPropagation();

export const LanyardCard: React.FC = () => {
  const reduce = useReducedMotion();
  const { isMobile, canHover } = useDevice();
  const heroRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Di HP, gerakan dibuat lebih cepat dan lebih ringan
  const pace = isMobile ? 0.75 : 1;
  // Intensitas parallax dan scroll dikurangi di layar kecil
  const k = isMobile ? 0.5 : 1;

  // Animasi masuk hero: elemen bergeser sambil dari blur ke tajam.
  // Di HP blur dimatikan agar lebih ringan.
  const enter = (delay: number, { x = 0, y = 0 }: Offset = {}, duration = 0.8) => ({
    initial: reduce ? false : { opacity: 0, x, y, ...(isMobile ? {} : { filter: 'blur(8px)' }) },
    animate: { opacity: 1, x: 0, y: 0, ...(isMobile ? {} : { filter: 'blur(0px)' }) },
    transition: { delay: delay * pace, duration: duration * pace, ease: EASE_OUT },
  });

  // Animasi tirai untuk bagian About. Langsung muncul saat halaman dibuka
  // (tidak menunggu scroll), sehingga teks selalu terlihat.
  const reveal = (index = 0) => ({
    initial: reduce ? false : { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0 },
    animate: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
    transition: { delay: (1.2 + index * 0.12) * pace, duration: 1 * pace, ease: EASE_OUT },
  });

  // Posisi kursor atau jari di dalam hero (0 sampai 1)
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 90, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 90, damping: 18, mass: 0.6 });

  // Spotlight merah yang mengikuti kursor
  const spotX = useTransform(sx, (v) => `${v * 100}%`);
  const spotY = useTransform(sy, (v) => `${v * 100}%`);
  const spotlight = useMotionTemplate`radial-gradient(560px circle at ${spotX} ${spotY}, rgba(220,38,38,0.24), rgba(0,0,0,0) 65%)`;

  // Parallax tiga lapis: judul di belakang, foto di tengah, nama di depan
  const titleX = useTransform(sx, [0, 1], [18 * k, -18 * k]);
  const nameX = useTransform(sx, [0, 1], [-10 * k, 10 * k]);
  const photoX = useTransform(sx, [0, 1], [12 * k, -12 * k]);
  const photoRotateY = useTransform(sx, [0, 1], [-7, 7]);
  const photoRotateX = useTransform(sy, [0, 1], [5, -5]);

  // Scroll: hero perlahan tenggelam dan memudar saat digulir
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const titleScrollY = useTransform(scrollYProgress, [0, 1], [0, -140 * k]);
  const titleScrollOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.1]);
  const nameScrollY = useTransform(scrollYProgress, [0, 1], [0, -70 * k]);
  const nameScrollOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const photoScrollY = useTransform(scrollYProgress, [0, 1], [0, 100 * k]);
  const photoScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  // Kemiringan bingkai Publication Design mengikuti kursor
  const gx = useMotionValue(0.5);
  const gy = useMotionValue(0.5);
  const gsx = useSpring(gx, { stiffness: 140, damping: 16 });
  const gsy = useSpring(gy, { stiffness: 140, damping: 16 });
  const cardRotateY = useTransform(gsx, [0, 1], [-5, 5]);
  const cardRotateX = useTransform(gsy, [0, 1], [4, -4]);

  useEffect(() => {
    ensureAntonFont();
  }, []);

  // Muat semua foto di awal agar pergantian tidak berkedip
  useEffect(() => {
    EDIT_GALLERY.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }, []);

  // Auto-rotate bingkai Publication Design. Berhenti saat kursor di atas bingkai
  // atau saat pratinjau sedang terbuka.
  useEffect(() => {
    if (isPaused || isOpen || EDIT_GALLERY.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % EDIT_GALLERY.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isOpen]);

  // Saat pratinjau terbuka: tombol Esc menutup, panah kiri/kanan berpindah foto,
  // dan scroll halaman di belakang dikunci
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
      if (e.key === 'ArrowLeft') {
        setActiveSlide((prev) => (prev - 1 + EDIT_GALLERY.length) % EDIT_GALLERY.length);
      }
      if (e.key === 'ArrowRight') {
        setActiveSlide((prev) => (prev + 1) % EDIT_GALLERY.length);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handlePrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + EDIT_GALLERY.length) % EDIT_GALLERY.length);
  };

  const handleNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % EDIT_GALLERY.length);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover || reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };

  const resetHeroPointer = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover || reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    gx.set((e.clientX - rect.left) / rect.width);
    gy.set((e.clientY - rect.top) / rect.height);
  };

  const resetCardPointer = () => {
    gx.set(0.5);
    gy.set(0.5);
  };

  // Buka pratinjau lewat klik atau tombol Enter/Spasi saat bingkai difokus
  const handleImageKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const currentEdit = EDIT_GALLERY[activeSlide];

  // Nomor huruf untuk mengatur urutan kemunculan judul
  let letterIndex = 0;

  // Pratinjau besar. Dirender lewat portal agar tidak terpengaruh tilt atau scroll hero
  const lightbox = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Publication Design"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.6, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.55 * pace, ease: EASE_OUT }}
            onClick={stopClick}
            className="relative w-full max-w-4xl rounded-2xl border border-white/15 bg-zinc-950/95 p-3 md:p-4 shadow-2xl shadow-black"
          >
            <div
              style={{ background: currentEdit.glow }}
              className="relative h-[58vh] md:h-[70vh] w-full overflow-hidden rounded-xl"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={`lightbox-${activeSlide}`}
                  src={currentEdit.src}
                  alt={currentEdit.title}
                  initial={reduce ? false : { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.03 }}
                  animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.6 * pace, ease: EASE_OUT }}
                  style={{ filter: currentEdit.filter }}
                  className="h-full w-full object-contain p-3"
                />
              </AnimatePresence>

              {/* Tombol tutup */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup pratinjau"
                className="absolute top-3 right-3 z-10 rounded-full bg-black/70 p-2 text-white/90 hover:bg-red-600 transition"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Tombol prev/next */}
              {EDIT_GALLERY.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 p-2 text-white/90 hover:bg-red-600 transition"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-black/70 p-2 text-white/90 hover:bg-red-600 transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex items-end justify-between gap-3 px-1">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
                  PUBLICATION DESIGN
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-white">
                  {currentEdit.title}
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-medium uppercase tracking-widest text-white/55">
                {currentEdit.tag}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section className="pb-2">
      {/* AREA HERO (Foto + Judul + Nama + Navigasi) */}
      <div
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={resetHeroPointer}
        className="relative w-full overflow-hidden select-none flex flex-col md:block md:h-[min(760px,90vh)]"
      >
        {/* Cahaya merah latar yang mengembang */}
        <motion.div
          aria-hidden
          initial={reduce ? false : { opacity: 0, scale: 1.2 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2 * pace, ease: EASE_OUT }}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 45% at 50% 55%, rgba(220,38,38,0.3) 0%, rgba(0,0,0,0) 70%)',
          }}
        />

        {/* Spotlight yang mengikuti kursor atau jari */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: spotlight, mixBlendMode: 'screen' }}
        />

        {/* 1. Teks nama, bergerak mengikuti kursor dan memudar saat scroll */}
        <motion.div
          style={{ x: nameX, y: nameScrollY, opacity: nameScrollOpacity }}
          className="md:absolute md:z-20 md:left-14 md:top-[15%]"
        >
          <motion.p
            {...enter(0.4, { x: -24 })}
            className="mt-12 md:mt-0 px-5 md:px-0 italic text-2xl sm:text-3xl md:text-4xl font-light text-white"
          >
            Hello, I&apos;m
          </motion.p>

          <motion.h2
            initial={reduce ? false : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            transition={{ delay: 0.55 * pace, duration: 1.1 * pace, ease: EASE_OUT }}
            className="mt-2 px-5 md:px-0 text-2xl sm:text-3xl md:text-5xl font-black uppercase text-white leading-tight whitespace-nowrap drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]"
          >
            Daniel Paulus
          </motion.h2>

          <motion.p
            initial={reduce ? false : { opacity: 0, letterSpacing: '0.7em' }}
            animate={{ opacity: 1, letterSpacing: '0.25em' }}
            transition={{ delay: 0.75 * pace, duration: 1.2 * pace, ease: EASE_OUT }}
            className="mt-2 px-5 md:px-0 text-xs md:text-sm font-semibold uppercase text-white/90"
          >
            S.Kom
          </motion.p>

          <motion.p
            {...enter(0.9, { x: -24 }, 0.6)}
            className="mt-3 px-5 md:px-0 flex items-center gap-2 text-xs md:text-sm font-semibold uppercase tracking-widest text-white"
          >
            <motion.span
              aria-hidden
              animate={reduce ? undefined : { scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 1.6 }}
              className="w-2 h-2 bg-amber-300 rounded-full shrink-0"
            />
            Informatics
          </motion.p>
        </motion.div>

        {/* 2 & 3. Judul dan foto */}
        <div className="order-1 grid grid-cols-1 md:contents">
          {/* Judul: setiap huruf berputar naik seperti dibalik, bergerak berlawanan dengan kursor */}
          <motion.div
            style={{ x: titleX, y: titleScrollY, opacity: titleScrollOpacity }}
            className="row-start-2 col-start-1 relative z-10 self-start w-full mt-4 px-5 md:mt-0 md:px-14 md:absolute md:inset-x-0 md:top-[44%] pointer-events-none"
          >
            <h1
              aria-label={TITLE_TEXT}
              className="font-normal uppercase text-red-600 drop-shadow-[0_0_50px_rgba(220,38,38,0.45)] [text-wrap:balance]"
              style={{
                fontFamily: TITLE_FONT,
                fontSize: 'clamp(2.25rem, 6.4vw, 6.5rem)',
                lineHeight: 0.95,
                perspective: 900,
                transform: 'scaleY(1.1)',
                transformOrigin: 'top left',
              }}
            >
              {TITLE_WORDS.map((word, wi) => (
                <React.Fragment key={`${word}-${wi}`}>
                  <span aria-hidden="true" className="inline-block whitespace-nowrap">
                    {Array.from(word).map((ch, ci) => {
                      const delay = (0.7 + letterIndex * 0.022) * pace;
                      letterIndex += 1;
                      return (
                        <motion.span
                          key={ci}
                          className="inline-block"
                          initial={reduce ? false : { y: '0.6em', rotateX: -90, opacity: 0 }}
                          animate={{ y: '0em', rotateX: 0, opacity: 1 }}
                          transition={{ delay, duration: 0.9 * pace, ease: EASE_OUT }}
                        >
                          {ch}
                        </motion.span>
                      );
                    })}
                  </span>
                  {wi < TITLE_WORDS.length - 1 ? ' ' : null}
                </React.Fragment>
              ))}
            </h1>
          </motion.div>

          {/* Foto: naik dari bawah seperti tirai, lalu garis pemindai merah melintasinya */}
          <div className="row-start-1 col-start-1 relative md:absolute md:bottom-0 md:left-1/2 md:-translate-x-1/2 z-0 pointer-events-none mx-auto md:mx-0 w-[72%] md:w-[52%] h-[380px] sm:h-[440px] md:h-[110%]">
            <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
              <defs>
                <filter id="photo-grain" colorInterpolationFilters="sRGB">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.85"
                    numOctaves="2"
                    stitchTiles="stitch"
                    result="noise"
                  />
                  <feColorMatrix
                    in="noise"
                    type="matrix"
                    values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1"
                    result="mono"
                  />
                  <feComponentTransfer in="mono" result="soft">
                    <feFuncR type="linear" slope="0.8" intercept="0.1" />
                    <feFuncG type="linear" slope="0.8" intercept="0.1" />
                    <feFuncB type="linear" slope="0.8" intercept="0.1" />
                  </feComponentTransfer>
                  <feBlend in="SourceGraphic" in2="soft" mode="overlay" result="blended" />
                  <feComposite in="blended" in2="SourceAlpha" operator="in" />
                </filter>
              </defs>
            </svg>

            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.12),transparent_60%)]" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-[6%] rounded-[50%] bg-black/90 blur-xl" />

            {/* Lapisan 1: saat scroll, foto tenggelam dan sedikit membesar */}
            <motion.div
              style={{ y: photoScrollY, scale: photoScrollScale, transformPerspective: 1000 }}
              className="relative w-full h-full"
            >
              {/* Lapisan 2: intro naik dari bawah, lalu miring 3D mengikuti kursor */}
              <motion.div
                initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0, y: 60 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 }}
                transition={{ delay: 0.2 * pace, duration: 1.4 * pace, ease: EASE_OUT }}
                style={{
                  rotateX: photoRotateX,
                  rotateY: photoRotateY,
                  filter: 'url(#photo-grain)',
                }}
                className="relative w-full h-full"
              >
                <motion.img
                  src={PHOTO_URL}
                  alt="Daniel Paulus, S.Kom"
                  draggable={false}
                  style={{
                    x: photoX,
                    scale: 1.15,
                    transformOrigin: '50% 100%',
                    filter: PHOTO_FILTER,
                  }}
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-full h-full object-contain object-bottom"
                />
              </motion.div>
            </motion.div>

            {/* Garis pemindai merah yang turun melintasi foto saat muncul */}
            <motion.div
              aria-hidden
              initial={reduce ? false : { top: '0%', opacity: 0 }}
              animate={reduce ? { opacity: 0 } : { top: '100%', opacity: [0, 1, 1, 0] }}
              transition={{ delay: 0.25 * pace, duration: 1.6 * pace, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-x-0 z-10 h-[2px] bg-red-500 shadow-[0_0_20px_6px_rgba(239,68,68,0.55)]"
            />
          </div>
        </div>

        {/* 4. Menu navigasi kanan atas, garis bawah tergambar saat muncul */}
        <nav className="order-2 md:order-none relative md:absolute md:right-14 md:top-[15%] z-30 flex md:flex-col items-end justify-end gap-5 md:gap-4 px-5 md:px-0 py-4 md:py-0">
          {NAV_ITEMS.map((item, i) => (
            <motion.a
              key={item.href}
              href={item.href}
              initial={reduce ? false : { opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (1.1 + i * 0.1) * pace, duration: 0.6 * pace, ease: EASE_OUT }}
              className="group relative text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-white/85 hover:text-red-400 transition-colors"
            >
              {item.label}
              <motion.span
                aria-hidden
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: (1.4 + i * 0.1) * pace, duration: 0.6 * pace, ease: EASE_OUT }}
                className="absolute -bottom-1 left-0 right-0 h-px origin-left bg-white/40 group-hover:bg-red-500 transition-colors"
              />
            </motion.a>
          ))}
        </nav>
      </div>

      {/* 5. ABOUT ME + BINGKAI PUBLICATION DESIGN */}
      <div
        id="tentang"
        className="relative z-20 mt-4 md:mt-6 px-5 md:px-14 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 space-y-3">
          <motion.p
            {...reveal(0)}
            className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300"
          >
            ABOUT ME
          </motion.p>
          <motion.p {...reveal(1)} className="text-sm md:text-base text-white/90 leading-relaxed">
            Hi, I am Daniel Kristiadi Paulus, S.Kom, a graduate in Informatics from Khairun University in Ternate, North Maluku.
            My undergraduate thesis focused on implementing K-Means clustering to identify climate and weather patterns in Ternate,
            combining data verification, exploratory analysis, and visual dashboards to turn raw environmental records into actionable insights.
          </motion.p>
          <motion.p {...reveal(2)} className="text-sm md:text-base text-white/90 leading-relaxed">
            Beyond academics, I have built hands-on experience in leadership and community service serving as KKN (Kubermas) Coordinator
            in Kelurahan Soa across 18 community initiatives and contributing to HMTI Khairun (Hublu &amp; Humas), alongside organizational
            roles in PMK and GMKI. My practical work internship in the Livestock Division at the Department of Agriculture of North Maluku
            further strengthened my discipline in field monitoring and building information systems for public-sector workflows.
          </motion.p>
          <motion.p {...reveal(3)} className="text-sm md:text-base text-white/90 leading-relaxed">
            In software engineering, I work across full-stack web development, interactive data dashboards, desktop utilities, and mobile apps using
            Python, Streamlit, Flutter/Dart, Firebase, and OCR tooling with a strong focus on clean UI/UX and dark-mode interfaces. I am open
            to full-time roles, internships, and collaborative projects in software engineering, data analytics, and product development.
          </motion.p>

          {/* Tombol View CV */}
          <motion.div {...reveal(4)} className="pt-2">
            <a
              href={CV_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-amber-300/60 bg-amber-300/10 hover:bg-amber-300 hover:text-neutral-950 transition-colors px-4 py-2 text-xs sm:text-sm font-semibold text-amber-300"
            >
              <FileText className="w-4 h-4" />
              View CV
            </a>
          </motion.div>
        </div>

        {/* Kolom kanan: bingkai Publication Design */}
        <div className="lg:col-span-5 w-full space-y-2.5">
          <motion.div {...reveal(0)} className="flex items-end justify-between gap-3 px-1">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
                PUBLICATION DESIGN
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={currentEdit.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                    className="truncate"
                  >
                    {currentEdit.title}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={currentEdit.tag}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="shrink-0 text-[11px] font-medium uppercase tracking-widest text-white/55"
              >
                {currentEdit.tag}
              </motion.span>
            </AnimatePresence>
          </motion.div>

          {/* Bingkai: terbuka dari atas seperti tirai, dan miring mengikuti kursor */}
          <motion.div
            initial={reduce ? false : { clipPath: 'inset(0% 0% 100% 0% round 12px)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 12px)', opacity: 1 }}
            transition={{ delay: 1.5 * pace, duration: 1.1 * pace, ease: EASE_OUT }}
            style={{
              rotateX: cardRotateX,
              rotateY: cardRotateY,
              transformPerspective: 900,
            }}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={resetCardPointer}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="group relative w-full rounded-xl border border-white/15 bg-zinc-950/90 p-3 shadow-2xl shadow-black/70 overflow-hidden"
          >
            {/* Sudut bingkai menyala satu per satu */}
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.0 * pace, duration: 0.5 * pace, ease: EASE_OUT }}
              className="pointer-events-none absolute top-2 left-2 z-20 h-3.5 w-3.5 origin-top-left border-t-2 border-l-2 border-red-500"
            />
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.1 * pace, duration: 0.5 * pace, ease: EASE_OUT }}
              className="pointer-events-none absolute top-2 right-2 z-20 h-3.5 w-3.5 origin-top-right border-t-2 border-r-2 border-red-500"
            />
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.2 * pace, duration: 0.5 * pace, ease: EASE_OUT }}
              className="pointer-events-none absolute bottom-2 left-2 z-20 h-3.5 w-3.5 origin-bottom-left border-b-2 border-l-2 border-amber-300/80"
            />
            <motion.span
              aria-hidden
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.3 * pace, duration: 0.5 * pace, ease: EASE_OUT }}
              className="pointer-events-none absolute bottom-2 right-2 z-20 h-3.5 w-3.5 origin-bottom-right border-b-2 border-r-2 border-amber-300/80"
            />

            {/* Area foto: klik untuk memperbesar */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Perbesar foto"
              onClick={() => setIsOpen(true)}
              onKeyDown={handleImageKey}
              style={{ background: currentEdit.glow }}
              className="group/photo relative h-[240px] sm:h-[275px] w-full cursor-zoom-in overflow-hidden rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              {/* Foto berganti dengan wipe dari kiri ke kanan */}
              <AnimatePresence mode="wait">
                <motion.img
                  key={`${currentEdit.tag}-${activeSlide}`}
                  src={currentEdit.src}
                  alt={currentEdit.title}
                  initial={reduce ? false : { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)', scale: 1.04 }}
                  animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.7 * pace, ease: EASE_OUT }}
                  style={{ filter: currentEdit.filter }}
                  className="h-full w-full object-contain object-top pt-3"
                />
              </AnimatePresence>

              {/* Ikon perbesar: muncul saat di-hover, selalu terlihat samar di HP */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-2.5 left-2.5 z-20 rounded-md bg-black/60 p-1.5 text-white/80 opacity-70 md:opacity-0 md:group-hover/photo:opacity-100 transition"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </span>

              {/* Tombol view work di dalam bingkai */}
              {/* Tombol view work di dalam bingkai */}
              <a
                href="https://drive.google.com/drive/folders/1TYrTstcHC_QEUHWPtcqG_FMO6hvpTYN-?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute right-3.5 bottom-3.5 z-20 inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-500 transition-colors text-white text-xs font-semibold px-3.5 py-2 rounded-md shadow-lg shadow-red-900/50"
              >
                view work
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              {/* Tombol prev/next saat hover */}
              {EDIT_GALLERY.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      stopClick(e);
                      handlePrevSlide();
                    }}
                    aria-label="Foto sebelumnya"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/65 p-1.5 text-white/85 opacity-0 group-hover:opacity-100 hover:bg-red-600 transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      stopClick(e);
                      handleNextSlide();
                    }}
                    aria-label="Foto berikutnya"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-black/65 p-1.5 text-white/85 opacity-0 group-hover:opacity-100 hover:bg-red-600 transition"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Indikator slide */}
            <div className="mt-2.5 flex items-center justify-end px-3 pb-0.5">
              <div className="flex items-center gap-1.5">
                {EDIT_GALLERY.map((item, idx) => (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Pilih ${item.title}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeSlide ? 'w-6 bg-red-600' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {typeof document !== 'undefined' ? createPortal(lightbox, document.body) : null}
    </section>
  );
};