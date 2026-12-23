import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Send, CheckCircle } from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import emailjs from "@emailjs/browser";
import { useInView } from "./hooks/useInView";

const BRAND_NAME = "DANIEL";
const EMAIL = "danieldjamilui@gmail.com";
const GITHUB_URL = "https://github.com/danieldjamilui-ux";
const INSTAGRAM_URL = "https://www.instagram.com/dani_djamilui/";
const LINKEDIN_URL =
  "https://www.linkedin.com/in/daniel-kristiadi-paulus-b310613b8/";
const WHATSAPP_URL =
  "https://wa.me/6281245948561?text=Halo%20Daniel,%20saya%20tertarik%20untuk%20berdiskusi%20mengenai%20proyek.%20Terima%20kasih.";

// URL worker yang meneruskan pesan ke WhatsApp (lihat contact-worker.js).
// Ganti dengan URL worker kamu setelah dideploy.
const CONTACT_API_URL = "https://contact-worker.danieldjamilui.workers.dev";

// Kirim juga salinan lewat email (EmailJS) sebagai cadangan. Ubah ke false jika tidak diperlukan.
const ALSO_SEND_EMAIL = true;

// Kredensial EmailJS (public key memang dirancang untuk dipakai di browser).
// Batasi domain yang boleh memakainya di dashboard EmailJS.
const EMAILJS_SERVICE_ID = "service_vu9tj6i";
const EMAILJS_TEMPLATE_ID = "template_kksbf1u";
const EMAILJS_PUBLIC_KEY = "AoMWg9Nmy85AHbY5_";

const quickLinks = [
  { label: "EMAIL", href: `mailto:${EMAIL}` },
  { label: "GITHUB", href: GITHUB_URL },
  { label: "LINKEDIN", href: LINKEDIN_URL },
  { label: "INSTAGRAM", href: INSTAGRAM_URL },
  { label: "WHATSAPP", href: WHATSAPP_URL },
];

const EMPTY_FORM = { name: "", whatsapp: "", message: "" };
type FormState = typeof EMPTY_FORM;

const inputClass =
  "w-full px-4 py-3 bg-transparent border border-neutral-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-white placeholder-neutral-500 transition-all";

const labelClass = "block text-neutral-300 text-sm mb-2";

// Jika deteksi scroll tidak berjalan, konten tetap ditampilkan setelah waktu ini
const FALLBACK_SHOW_MS = 2000;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function Contact() {
  const { ref, inView } = useInView({ threshold: 0.1 });
  const [timedOut, setTimedOut] = useState(false);
  const [formData, setFormData] = useState<FormState>(EMPTY_FORM);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Konten tidak boleh tetap tersembunyi jika deteksi scroll gagal
  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), FALLBACK_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Status "berhasil" hilang sendiri setelah 4 detik, dan timer dibersihkan saat komponen dilepas
  useEffect(() => {
    if (!isSent) return;
    const timer = window.setTimeout(() => setIsSent(false), 4000);
    return () => window.clearTimeout(timer);
  }, [isSent]);

  const show = (inView || timedOut) ? "visible" : "hidden";

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending) return;

    const payload = formData;
    setIsSending(true);
    setErrorMessage("");

    try {
      const res = await fetch(CONTACT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      setIsSent(true);
      setFormData(EMPTY_FORM);

      if (ALSO_SEND_EMAIL) {
        emailjs
          .send(
            EMAILJS_SERVICE_ID,
            EMAILJS_TEMPLATE_ID,
            {
              name: payload.name,
              whatsapp: payload.whatsapp,
              message: payload.message,
            },
            EMAILJS_PUBLIC_KEY
          )
          .catch((error) => console.error("Cadangan email gagal:", error));
      }
    } catch (error) {
      console.error(error);
      // Data form tetap dibiarkan agar pengunjung bisa mencoba lagi
      setErrorMessage("Pesan belum terkirim. Silakan coba lagi beberapa saat.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="kontak"
      className="relative text-white overflow-hidden pt-24 pb-12 scroll-mt-24 border-t border-white/10"
    >
      <div className="max-w-6xl mx-auto px-6 relative z-10" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Kiri: gaya minimalis */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate={show}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 flex flex-col justify-between space-y-8"
          >
            <div>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white mb-6">
                {BRAND_NAME}
              </h2>

              <nav aria-label="Tautan kontak" className="flex flex-wrap gap-x-6 gap-y-3">
                {quickLinks.map((item) => {
                  const isExternal = item.href.startsWith("http");
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      className="text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-neutral-300 underline underline-offset-4 decoration-neutral-600 hover:text-red-400 hover:decoration-red-500 transition-colors"
                    >
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <p className="text-sm text-neutral-400 leading-relaxed max-w-md">
              Have a project, collaboration, or technical discussion in mind? Send
              a direct message using the form on the side.
            </p>
          </motion.div>

          {/* Kanan: Form Kontak */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate={show}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-7"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    autoComplete="name"
                    className={inputClass}
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label htmlFor="whatsapp" className={labelClass}>
                    No WhatsApp
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    id="whatsapp"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    required
                    autoComplete="tel"
                    pattern="[0-9+\- ]{8,20}"
                    title="Gunakan angka, spasi, +, atau tanda -"
                    className={inputClass}
                    placeholder="example: 0812-3456-7890"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className={labelClass}>
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  maxLength={1000}
                  rows={5}
                  className={`${inputClass} resize-none`}
                  placeholder="Your message..."
                />
              </div>

              {/* Pesan error dibacakan oleh pembaca layar */}
              <p aria-live="polite" className="min-h-[1.25rem] text-sm text-red-400">
                {errorMessage}
              </p>

              <motion.button
                type="submit"
                disabled={isSending || isSent}
                whileHover={!isSending && !isSent ? { scale: 1.01 } : {}}
                whileTap={!isSending && !isSent ? { scale: 0.99 } : {}}
                className="w-full px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-lg shadow-red-900/40 hover:shadow-red-600/50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="flex items-center justify-center gap-2">
                  <AnimatePresence mode="wait">
                    {isSending ? (
                      <motion.span
                        key="sending"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                      >
                        <motion.span
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        Mengirim...
                      </motion.span>
                    ) : isSent ? (
                      <motion.span
                        key="sent"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                      >
                        <CheckCircle className="w-5 h-5" />
                        Pesan Anda berhasil terkirim!
                      </motion.span>
                    ) : (
                      <motion.span
                        key="send"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2"
                      >
                        Send
                        <Send className="w-5 h-5" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}