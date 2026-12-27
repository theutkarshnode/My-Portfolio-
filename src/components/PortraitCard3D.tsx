import React, { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { PROFILE } from '../data/portfolioData';

export const PortraitCard3D: React.FC = () => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [imgError, setImgError] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const shineX = useMotionValue(50);
  const shineY = useMotionValue(30);

  const springRX = useSpring(rotateX, { stiffness: 220, damping: 24 });
  const springRY = useSpring(rotateY, { stiffness: 220, damping: 24 });
  const shineBg = useMotionTemplate`radial-gradient(360px circle at ${shineX}% ${shineY}%, rgba(255,255,255,0.16), transparent 65%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 9);
    rotateY.set((px - 0.5) * 10);
    shineX.set(px * 100);
    shineY.set(py * 100);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: 1200 }} className="relative h-full w-full">
      <motion.div
        ref={frameRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{
          rotateX: springRX,
          rotateY: springRY,
          transformStyle: 'preserve-3d',
        }}
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="group relative h-[460px] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d12] shadow-2xl shadow-black/60 sm:h-[520px] lg:h-[560px]"
      >
        {!imgError ? (
          <img
            src={PROFILE.portraitUrl}
            alt="Utkarsh Tiwari portrait in a monochrome gallery"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-zinc-900 font-display text-6xl font-bold text-zinc-700">
            UT
          </div>
        )}

        {/* Measured contrast scrim + vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060709]/92 via-transparent to-[#060709]/25" />

        {/* Subtle pointer specular reflection */}
        <motion.div
          style={{ background: shineBg }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Quiet gallery caption bar */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="font-display text-base font-semibold text-white">{PROFILE.name}</p>
            <p className="font-mono text-xs text-zinc-300">
              @{PROFILE.handle} · {PROFILE.location}
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-zinc-400">
            2026
          </span>
        </div>
      </motion.div>
    </div>
  );
};
