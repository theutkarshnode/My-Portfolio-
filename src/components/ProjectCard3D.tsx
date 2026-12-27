import React, { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, Star } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectCard3DProps {
  project: PortfolioProject;
  index: number;
  featured?: boolean;
  onSelect: (project: PortfolioProject) => void;
}

export const ProjectCard3D: React.FC<ProjectCard3DProps> = ({
  project,
  index,
  featured = false,
  onSelect,
}) => {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const springRX = useSpring(rotateX, { stiffness: 260, damping: 24 });
  const springRY = useSpring(rotateY, { stiffness: 260, damping: 24 });
  const glareBg = useMotionTemplate`radial-gradient(380px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.11), transparent 60%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateX.set((0.5 - py) * 7);
    rotateY.set((px - 0.5) * 9);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <div style={{ perspective: 1100 }} className={featured ? 'lg:col-span-2' : ''}>
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(project)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: springRX,
          rotateY: springRY,
          transformStyle: 'preserve-3d',
        }}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.25), ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f14] text-left transition-colors hover:border-white/25"
      >
        <ProjectArtwork
          motif={project.motif}
          accentHex={project.accentHex}
          title={project.title}
          large={featured}
        />

        {/* Specular pointer glare */}
        <motion.div
          style={{ background: glareBg }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="relative z-10 flex flex-1 flex-col justify-between p-6">
          <div>
            {/* Clean zero-pill metadata line */}
            <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
              <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                <span>{indexLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{project.language}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
                {project.stars > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-zinc-300">
                      <Star className="h-3 w-3" />
                      {project.stars}
                    </span>
                  </>
                )}
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            </div>

            <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {project.title}
            </h3>

            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-400">
              {project.tagline}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-white/8 pt-4 font-mono text-[11px] text-zinc-400">
            {project.stack.slice(0, featured ? 5 : 4).map((tech, idx, arr) => (
              <React.Fragment key={tech}>
                <span>{tech}</span>
                {idx < arr.length - 1 && (
                  <span className="text-zinc-600" aria-hidden="true">
                    /
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </motion.button>
    </div>
  );
};
