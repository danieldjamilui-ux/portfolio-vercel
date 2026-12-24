import { useEffect, useState } from "react";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Skills } from "./components/Skills";
import { Contact } from "./components/Contact";
import { ScrollProgress } from "./components/ScrollProgress";
import { ParticlesBackground } from "./components/ParticlesBackground";
import { MiniGame } from "./components/MiniGame";

export default function App() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white relative overflow-x-hidden">
      {/* Cahaya merah lembut yang mengikuti mouse */}
      <div
        className="fixed w-96 h-96 rounded-full bg-gradient-to-r from-red-600/20 to-amber-500/10 blur-3xl pointer-events-none transition-transform duration-1000 ease-out z-0"
        style={{
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
        }}
      />

      <ParticlesBackground />
      <ScrollProgress />

      {/* Rapatkan jarak antar-section dan tarik sedikit jika ada padding bawaan di dalam komponen */}
      <main className="relative z-10 flex flex-col gap-6 md:gap-8 [&>section]:!py-6 [&>section]:!my-0">
        <Hero />
        <div id="proyek" className="-mt-6 md:-mt-10">
          <Projects />
        </div>
        <Skills />
        <Contact />
      </main>

      <footer className="relative z-10 bg-neutral-950 border-t border-white/10">
        {/* Mini game di bagian paling bawah, di atas teks hak cipta */}
        <MiniGame />

        <div className="container mx-auto px-4 py-8 flex flex-col items-center gap-3">
          <div className="h-1 w-12 bg-red-600" />
          <p className="text-sm text-white/50">
            © {new Date().getFullYear()}{" "}
            <span className="font-bold text-white">
              Daniel Paulus | Built with React, TypeScript &amp; Tailwind CSS
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}
