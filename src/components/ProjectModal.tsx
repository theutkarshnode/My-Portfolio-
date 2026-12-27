import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, GitFork, Star, X } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0c0e13] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0c0e13]/90 text-zinc-200 transition-colors hover:bg-white hover:text-black"
            >
              <X className="h-4 w-4" />
            </button>

            <ProjectArtwork motif={project.motif} accentHex={project.accentHex} title={project.title} large />

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-zinc-400">
                <span>{project.language}</span>
                <span aria-hidden="true">·</span>
                <span>{project.year}</span>
                {project.isLiveFromGitHub && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-400">Live GitHub Repository</span>
                  </>
                )}
                {project.stars > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" />
                      {project.stars}
                    </span>
                  </>
                )}
                {project.forks > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" />
                      {project.forks}
                    </span>
                  </>
                )}
              </div>

              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">
                {project.title}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {project.description}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  Key Highlights
                </h3>
                <ul className="mt-3 flex flex-col gap-2.5 text-sm text-zinc-300">
                  {project.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-xs text-blue-400">0{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  Technology Stack
                </h3>
                <p className="mt-2 font-mono text-xs text-zinc-200">
                  {project.stack.join('  ·  ')}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
                >
                  <span>View on GitHub</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
