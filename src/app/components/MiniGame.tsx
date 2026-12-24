import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Lightbulb, X } from 'lucide-react';

// ===== PENGATURAN KUIS (ubah angka di sini) =====
const QUESTIONS_PER_ROUND = 8; // jumlah soal per permainan
const TIME_PER_QUESTION = 15; // detik untuk menjawab setiap soal
const BEST_KEY = 'dev-quiz-best';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Question = {
  q: string; // pertanyaan
  options: string[]; // pilihan jawaban
  answer: number; // posisi jawaban benar (dimulai dari 0)
  explain: string; // penjelasan yang muncul setelah menjawab
};

type Phase = 'idle' | 'playing' | 'over';

// ===== BANK SOAL =====
// Tambah soal baru dengan format yang sama. Bagian "explain" adalah inti belajarnya.
const QUESTION_BANK: Question[] = [
  {
    q: 'Apa kepanjangan dari HTML?',
    options: [
      'High Text Markup Language',
      'Hypertext Markup Language',
      'Hyper Transfer Markup Language',
      'Home Tool Markup Language',
    ],
    answer: 1,
    explain:
      'HTML adalah bahasa markup untuk menyusun struktur halaman web, seperti judul, paragraf, dan gambar.',
  },
  {
    q: 'Apa fungsi useState di React?',
    options: [
      'Mengambil data dari API',
      'Menyimpan state yang bisa berubah dan memicu render ulang',
      'Membuat rute halaman baru',
      'Mengatur warna teks',
    ],
    answer: 1,
    explain:
      'Saat nilai dari useState diubah lewat fungsi setter-nya, React menggambar ulang komponen dengan nilai terbaru.',
  },
  {
    q: 'Apa perbedaan const dan let di JavaScript?',
    options: [
      'const bisa diubah nilainya, let tidak',
      'let tidak bisa diubah nilainya, const bisa',
      'const tidak bisa diberi nilai baru, let bisa',
      'Keduanya sama persis',
    ],
    answer: 2,
    explain:
      'let boleh diberi nilai baru, sedangkan const tidak. Isi objek atau array yang dibuat dengan const tetap bisa diubah.',
  },
  {
    q: 'Apa kepanjangan dari API?',
    options: [
      'Aplikasi Program Interface',
      'Application Programming Interface',
      'Automated Program Integration',
      'Advanced Page Index',
    ],
    answer: 1,
    explain:
      'API adalah aturan komunikasi antar-aplikasi. Contohnya aplikasi cuaca yang mengambil data dari server cuaca.',
  },
  {
    q: 'Kode status HTTP apa yang berarti halaman tidak ditemukan?',
    options: ['200', '301', '404', '500'],
    answer: 2,
    explain:
      '200 berarti berhasil, 301 berarti halaman dipindah, 404 berarti tidak ditemukan, dan 500 berarti ada error di server.',
  },
  {
    q: 'Apa fungsi utama Git?',
    options: [
      'Mengompres gambar',
      'Mencatat riwayat perubahan kode dan memudahkan kolaborasi',
      'Menjalankan database',
      'Mendesain antarmuka',
    ],
    answer: 1,
    explain:
      'Git adalah version control. Setiap perubahan tercatat, sehingga kamu bisa kembali ke versi sebelumnya kapan saja.',
  },
  {
    q: 'Apa kepanjangan dari CSS?',
    options: [
      'Computer Style Sheets',
      'Cascading Style Sheets',
      'Creative Styling System',
      'Colorful Style Syntax',
    ],
    answer: 1,
    explain:
      'CSS mengatur tampilan elemen HTML, seperti warna, ukuran, jarak, dan tata letak.',
  },
  {
    q: 'Di Tailwind CSS, apa fungsi class flex?',
    options: [
      'Membuat elemen menjadi flex container',
      'Membuat teks menjadi tebal',
      'Menambah bayangan pada elemen',
      'Membuat elemen transparan',
    ],
    answer: 0,
    explain:
      'flex mengubah elemen menjadi flex container, sehingga anak-anaknya bisa diatur berjajar dengan justify-* dan items-*.',
  },
  {
    q: 'Apa yang dimaksud dengan bug?',
    options: [
      'Fitur baru yang ditambahkan',
      'Kesalahan pada kode yang membuat program tidak berjalan sesuai harapan',
      'Jenis bahasa pemrograman',
      'Nama lain dari database',
    ],
    answer: 1,
    explain:
      'Bug adalah cacat pada kode. Proses mencari dan memperbaikinya disebut debugging.',
  },
  {
    q: 'Apa fungsi npm?',
    options: [
      'Package manager untuk memasang dan mengelola library JavaScript',
      'Editor untuk menulis kode',
      'Browser untuk membuka web',
      'Database untuk menyimpan data',
    ],
    answer: 0,
    explain:
      'npm (Node Package Manager) dipakai untuk memasang library, misalnya dengan perintah npm install framer-motion.',
  },
  {
    q: 'Apa yang dimaksud dengan responsive design?',
    options: [
      'Desain yang hanya bisa dibuka di desktop',
      'Desain yang menyesuaikan tampilan dengan ukuran layar',
      'Desain yang punya animasi bergerak',
      'Desain tanpa warna',
    ],
    answer: 1,
    explain:
      'Tampilan responsif menyusun ulang layout agar nyaman dilihat di HP, tablet, maupun laptop.',
  },
  {
    q: 'Apa kelebihan localStorage di browser?',
    options: [
      'Data tetap tersimpan walaupun halaman di-refresh atau ditutup',
      'Data otomatis dikirim ke server',
      'Bisa menjalankan kode di background',
      'Menghapus cache browser secara otomatis',
    ],
    answer: 0,
    explain:
      'localStorage menyimpan data di browser pengguna. Cocok untuk hal kecil seperti skor terbaik atau pengaturan tema.',
  },
  {
    q: 'Apa kepanjangan dari SQL?',
    options: [
      'Simple Query Language',
      'Structured Query Language',
      'System Question Logic',
      'Standard Quick Link',
    ],
    answer: 1,
    explain:
      'SQL dipakai untuk mengambil, menambah, mengubah, dan menghapus data di database relasional.',
  },
  {
    q: 'Apa yang dimaksud dengan deploy?',
    options: [
      'Menghapus kode yang lama',
      'Memindahkan aplikasi ke server agar bisa diakses pengguna',
      'Menulis dokumentasi proyek',
      'Menguji setiap fungsi satu per satu',
    ],
    answer: 1,
    explain:
      'Deploy adalah tahap merilis aplikasi ke lingkungan production supaya bisa dipakai pengguna.',
  },
  {
    q: 'Apa yang dilakukan method map() pada array?',
    options: [
      'Mengubah setiap elemen dan menghasilkan array baru',
      'Menghapus elemen pertama',
      'Mengurutkan isi array',
      'Mengubah array menjadi teks',
    ],
    answer: 0,
    explain:
      'map() membuat array baru dari hasil transformasi tiap elemen. Array aslinya tidak berubah.',
  },
];

// Mengacak urutan array (Fisher-Yates)
function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Mengacak urutan pilihan jawaban agar posisi jawaban benar tidak selalu sama
function prepareQuestion(item: Question): Question {
  const order = shuffle(item.options.map((_, i) => i));
  return {
    q: item.q,
    explain: item.explain,
    options: order.map((i) => item.options[i]),
    answer: order.indexOf(item.answer),
  };
}

// Membaca dan menyimpan skor terbaik di browser (aman jika penyimpanan diblokir)
const readBest = (): number => {
  if (typeof window === 'undefined') return 0;
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

const saveBest = (value: number) => {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Abaikan jika penyimpanan diblokir
  }
};

export const MiniGame: React.FC = () => {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>('idle');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  // null = belum dijawab, -1 = waktu habis, selain itu = nomor pilihan yang dipilih
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(readBest);
  const [isRecord, setIsRecord] = useState(false);

  const current = questions[index];
  const answered = selected !== null;
  const isCorrect = answered && current !== undefined && selected === current.answer;
  const isLast = index === questions.length - 1;
  const barWidth =
    phase === 'playing' ? (Math.max(0, timeLeft) / TIME_PER_QUESTION) * 100 : 0;

  const verdict =
    score === QUESTIONS_PER_ROUND
      ? 'Sempurna! Kamu sudah paham dasar-dasarnya.'
      : score >= QUESTIONS_PER_ROUND / 2
        ? 'Bagus! Baca lagi penjelasan yang terlewat.'
        : 'Tidak apa-apa. Pelajari penjelasannya lalu main lagi.';

  const startGame = () => {
    const picked = shuffle(QUESTION_BANK)
      .slice(0, QUESTIONS_PER_ROUND)
      .map(prepareQuestion);
    setQuestions(picked);
    setIndex(0);
    setSelected(null);
    setTimeLeft(TIME_PER_QUESTION);
    setScore(0);
    setIsRecord(false);
    setPhase('playing');
  };

  const finishGame = () => {
    setPhase('over');
    if (score > best) {
      setBest(score);
      saveBest(score);
      setIsRecord(true);
    }
  };

  // Hitung mundur hanya saat soal belum dijawab
  useEffect(() => {
    if (phase !== 'playing' || selected !== null) return;
    const id = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearInterval(id);
  }, [phase, selected, index]);

  // Waktu habis dihitung sebagai belum tepat, lalu jawaban benar ditampilkan
  useEffect(() => {
    if (phase === 'playing' && selected === null && timeLeft <= 0) {
      setSelected(-1);
    }
  }, [phase, selected, timeLeft]);

  const choose = (i: number) => {
    if (selected !== null || !current) return;
    setSelected(i);
    if (i === current.answer) setScore((s) => s + 1);
  };

  const nextQuestion = () => {
    if (isLast) {
      finishGame();
      return;
    }
    setIndex((n) => n + 1);
    setSelected(null);
    setTimeLeft(TIME_PER_QUESTION);
  };

  // Warna tombol pilihan: hijau untuk jawaban benar, merah untuk pilihan yang salah
  const optionClass = (i: number) => {
    const base =
      'flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300';
    if (!answered) {
      return `${base} cursor-pointer border-white/15 bg-white/[0.03] text-white/90 hover:border-white/40 hover:bg-white/[0.07]`;
    }
    if (current && i === current.answer) {
      return `${base} border-emerald-400/70 bg-emerald-500/15 text-white`;
    }
    if (i === selected) {
      return `${base} border-red-500/70 bg-red-600/15 text-white`;
    }
    return `${base} border-white/10 bg-white/[0.02] text-white/40`;
  };

  return (
    <section id="game" className="relative z-20 px-5 md:px-14 pt-10 md:pt-14 pb-10">
      <div className="mx-auto max-w-3xl">
        {/* Pemisah tipis */}
        <div className="mb-10 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

        {/* Judul dan penjelasan singkat */}
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
            LEARN BREAK
          </p>
          <h3 className="mt-1 text-xl md:text-2xl font-black uppercase text-white">
            Dev Quiz
          </h3>
          <p className="mt-1 text-xs md:text-sm text-white/60">
            Answer questions about programming. Each answer comes with an explanation, so you learn while you play.
          </p>
        </div>

        {/* Bagian atas seperti jendela editor */}
        <div className="flex items-center gap-1.5 rounded-t-xl border border-b-0 border-white/15 bg-zinc-900 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-3 font-mono text-[11px] text-white/50">quiz.ts</span>
        </div>

        {/* Statistik */}
        <div className="flex items-center justify-between border-x border-white/15 bg-zinc-900 px-4 py-2 text-[10px] md:text-xs font-semibold uppercase tracking-wider text-white/55">
          <span>
            Soal{' '}
            <span className="ml-1 tabular-nums text-white">
              {phase === 'playing' ? index + 1 : 0}/{QUESTIONS_PER_ROUND}
            </span>
          </span>
          <span>
            Skor <span className="ml-1 tabular-nums text-white">{score}</span>
          </span>
          <span>
            Waktu{' '}
            <span className="ml-1 tabular-nums text-white">
              {phase === 'playing' ? Math.max(0, timeLeft) : TIME_PER_QUESTION}s
            </span>
          </span>
          <span>
            Terbaik <span className="ml-1 tabular-nums text-amber-300">{best}</span>
          </span>
        </div>

        {/* Bilah waktu per soal */}
        <div className="h-1 w-full overflow-hidden border-x border-white/15 bg-white/10">
          <div
            key={index}
            className="h-full bg-red-600 transition-[width] duration-1000 ease-linear"
            style={{ width: `${barWidth}%` }}
          />
        </div>

        {/* Area permainan */}
        <div
          className="relative min-h-[400px] md:min-h-[420px] overflow-hidden rounded-b-xl border border-white/15 bg-zinc-950 p-5 md:p-7 select-none"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(220,38,38,0.1), rgba(0,0,0,0) 70%)',
          }}
        >
          {/* Soal dan pilihan jawaban */}
          {phase === 'playing' && current && (
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={reduce ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
              >
                <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">
                  // Pertanyaan {index + 1}
                </p>
                <h4 className="mt-2 text-base md:text-lg font-semibold leading-snug text-white">
                  {current.q}
                </h4>

                <div className="mt-5 grid gap-2.5 md:grid-cols-2">
                  {current.options.map((opt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => choose(i)}
                      disabled={answered}
                      className={optionClass(i)}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/20 font-mono text-[11px]">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {answered && i === current.answer && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {answered && i === selected && i !== current.answer && (
                        <X className="h-4 w-4 shrink-0 text-red-400" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Penjelasan setelah menjawab */}
                {answered && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    className="mt-5 rounded-lg border border-amber-300/30 bg-amber-300/5 p-4"
                  >
                    <p
                      className={`text-xs font-bold uppercase tracking-widest ${
                        isCorrect ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isCorrect ? 'Benar' : selected === -1 ? 'Waktu habis' : 'Belum tepat'}
                    </p>
                    <div className="mt-2 flex gap-2.5">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <p className="text-sm leading-relaxed text-white/80">{current.explain}</p>
                    </div>
                  </motion.div>
                )}

                {answered && (
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={nextQuestion}
                      className="rounded-md bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-red-900/50 transition-colors hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      {isLast ? 'Lihat hasil' : 'Lanjut'}
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Layar awal dan layar hasil */}
          <AnimatePresence>
            {phase !== 'playing' && (
              <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-zinc-950/90 px-6 text-center backdrop-blur-[2px]"
              >
                {phase === 'over' ? (
                  <>
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
                      Kuis selesai
                    </p>
                    <p className="text-5xl md:text-6xl font-black tabular-nums text-white">
                      {score}
                      <span className="text-2xl md:text-3xl text-white/40">
                        /{QUESTIONS_PER_ROUND}
                      </span>
                    </p>
                    <p className="max-w-xs text-xs md:text-sm text-white/70">{verdict}</p>
                    <p className="text-xs text-amber-300/80">
                      {isRecord ? 'Rekor baru!' : `Skor terbaik: ${best}`}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
                      Siap belajar?
                    </p>
                    <p className="max-w-sm text-xs md:text-sm text-white/65">
                      {QUESTIONS_PER_ROUND} soal, {TIME_PER_QUESTION} detik per soal. Setiap
                      jawaban dilengkapi penjelasan singkat.
                    </p>
                  </>
                )}

                <button
                  type="button"
                  onClick={startGame}
                  className="rounded-md bg-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-900/50 transition-colors hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  {phase === 'over' ? 'Main lagi' : 'Mulai'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
