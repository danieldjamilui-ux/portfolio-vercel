import React from 'react';
import { LanyardCard } from './LanyardCard';
import { useIsMobile } from './ui/use-mobile';

export const Hero: React.FC = () => {
  const isMobile = useIsMobile();

  return (
    <section
      id="hero"
      className="relative bg-neutral-950 text-white overflow-hidden"
    >
      {/* Background: cahaya merah dan hangat, senada dengan kartu */}
      <div className="absolute inset-0 pointer-events-none">
        {!isMobile && (
          <>
            <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-red-700/15 rounded-full blur-[140px]" />
            <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-amber-600/10 rounded-full blur-[130px]" />
          </>
        )}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
      </div>

      <div className="relative z-10 flex flex-col pt-4 pb-4 md:pb-6">
        <LanyardCard />
      </div>
    </section>
  );
};