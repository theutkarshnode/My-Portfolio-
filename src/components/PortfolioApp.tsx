import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Check, Github, Linkedin, Send } from 'lucide-react';
import { HeroScene3D } from './HeroScene3D';
import { PortraitCard3D } from './PortraitCard3D';
import { ProjectCard3D } from './ProjectCard3D';
import { ProjectModal } from './ProjectModal';
import { ProjectOrbital3D } from './ProjectOrbital3D';
import {
  CAPABILITIES,
  PROFILE,
  STACK_GROUPS,
  type PortfolioProject,
  type ProjectCategory,
} from '../data/portfolioData';
import { useGitHubProfile } from '../hooks/useGitHubProfile';

const FILTER_OPTIONS: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'All Work' },
  { id: 'ai-data', label: 'AI & Data' },
  { id: 'web', label: 'Full-Stack' },
  { id: '3d', label: '3D & WebGL' },
];

export default function PortfolioApp() {
  const github = useGitHubProfile(PROFILE.githubUsername);
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Utkarsh Tiwari — 3D Developer Portfolio';
    document.documentElement.classList.add('dark');
  }, []);

  const visibleProjects = useMemo(() => {
    if (filter === 'all') return github.projects;
    return github.projects.filter((p) => p.category === filter);
  }, [github.projects, filter]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !senderEmail.trim() || !message.trim()) {
      setFormError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError('');
    setSent(true);
    setSenderName('');
    setSenderEmail('');
    setMessage('');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="portfolio-theme min-h-screen overflow-x-hidden bg-[#060709] text-zinc-100">
        {/* Clean 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 border-b border-white/8 bg-[#060709]/88 px-6 py-4 lg:px-12">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8">
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
            >
              {PROFILE.name}
            </a>

            <nav className="hidden items-center gap-8 text-sm font-medium text-zinc-400 md:flex">
              <a href="#work" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
                Work
              </a>
              <a href="#lab" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
                3D Lab
              </a>
              <a href="#about" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
                About
              </a>
              <a href="#stack" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
                Stack
              </a>
            </nav>

            <a
              href="#contact"
              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </div>
        </header>

        {/* Hero Stage with Real-Time Interactive Three.js Sculpture */}
        <section id="top" className="relative overflow-hidden border-b border-white/8">
          <HeroScene3D className="absolute inset-0 z-0 opacity-90" />

          <div
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'radial-gradient(circle at 28% 45%, rgba(6,7,9,0.52) 0%, rgba(6,7,9,0.22) 55%, rgba(6,7,9,0.82) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-16 pt-14 lg:px-12 lg:pb-20 lg:pt-20">
            <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-7">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="font-mono text-xs tracking-wide text-zinc-400"
                >
                  {PROFILE.roleLine}
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 font-display text-[clamp(2.8rem,6.2vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white"
                >
                  {PROFILE.headline}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
                >
                  {github.bio || PROFILE.bio}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-9 flex flex-wrap items-center gap-4"
                >
                  <a
                    href="#work"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-500 whitespace-nowrap"
                  >
                    <span>Explore Projects</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </a>

                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0a0c10]/85 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                  </a>

                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0a0c10]/85 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/35 hover:text-white whitespace-nowrap"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
                  </a>
                </motion.div>
              </div>

              <div className="lg:col-span-5">
                <PortraitCard3D />
              </div>
            </div>

            {/* Responsive stats strip (fixed mobile spacing) */}
            <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-white/10 pt-8 lg:grid-cols-[0.85fr_0.85fr_1.4fr_1fr]">
              <div className="min-w-0">
                <p className="font-mono text-2xl font-semibold tabular-nums text-white sm:text-3xl">
                  {github.publicRepos !== null ? github.publicRepos : github.projects.length}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {github.status === 'live' ? 'Live GitHub repositories' : 'Showcased builds'}
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-2xl font-semibold tabular-nums text-white sm:text-3xl">
                  {github.followers !== null ? github.followers : '03'}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {github.followers !== null ? 'GitHub followers' : 'Core engineering disciplines'}
                </p>
              </div>
              <div className="col-span-2 min-w-0 border-t border-white/8 pt-5 lg:col-span-1 lg:border-t-0 lg:pt-0">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate font-mono text-xl font-semibold text-white transition-colors hover:text-blue-400 sm:text-2xl lg:text-[22px] xl:text-2xl"
                >
                  @{PROFILE.handle}
                </a>
                <p className="mt-1 text-xs text-zinc-400">Open-source handle</p>
              </div>
              <div className="col-span-2 min-w-0 lg:col-span-1">
                <p className="font-mono text-xl font-semibold text-white sm:text-2xl xl:text-3xl">
                  Open
                </p>
                <p className="mt-1 text-xs text-zinc-400">For collaborations &amp; roles</p>
              </div>
            </div>
          </div>
        </section>

        {/* Subtle Editorial Marquee Divider */}
        <div className="overflow-hidden border-b border-white/8 bg-[#090b0f] py-3.5" aria-hidden="true">
          <div className="marquee-track font-mono text-xs tracking-wider text-zinc-500">
            {Array.from({ length: 2 }).map((_, copyIdx) => (
              <div key={copyIdx} className="flex shrink-0 items-center gap-10 pr-10">
                <span>Selected Works</span>
                <span>·</span>
                <span>AI &amp; Agentic Systems</span>
                <span>·</span>
                <span>Real-Time WebSockets</span>
                <span>·</span>
                <span>Three.js &amp; WebGL</span>
                <span>·</span>
                <span>{PROFILE.handle}</span>
                <span>·</span>
                <span>Full-Stack Architecture</span>
                <span>·</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Projects Showcase */}
        <section id="work" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs text-zinc-500">01. Selected Work</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Featured Projects
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                {github.status === 'live'
                  ? `Synced live with github.com/${PROFILE.handle}. Hover any card for 3D depth or click to inspect architecture highlights.`
                  : `Curated engineering builds from @${PROFILE.handle}. Hover any card for 3D depth or click to inspect architecture highlights.`}
              </p>
            </div>

            <div className="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#0d0f14] p-1">
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="portfolio-filter-active"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-white/12"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {visibleProjects.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-white/10 bg-[#0d0f14] p-12 text-center">
              <p className="text-sm text-zinc-400">No projects in this category yet.</p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-3 text-sm font-semibold text-blue-400 hover:underline"
              >
                Show all work
              </button>
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project, idx) => (
                <ProjectCard3D
                  key={project.id}
                  project={project}
                  index={idx}
                  featured={filter === 'all' && idx === 0}
                  onSelect={setSelectedProject}
                />
              ))}
            </div>
          )}
        </section>

        {/* Interactive 3D Orbital Explorer */}
        <section id="lab" className="border-y border-white/8 bg-[#08090d]">
          <div className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs text-zinc-500">02. Spatial Showcase</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Interactive 3D Orbit
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Explore projects inside a live WebGL gallery built with Three.js, physically-based materials, and dynamic procedural textures.
                </p>
              </div>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-white whitespace-nowrap"
              >
                <span>Browse all repositories</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <ProjectOrbital3D projects={github.projects} onInspectProject={setSelectedProject} />
          </div>
        </section>

        {/* About & Capabilities */}
        <section id="about" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-zinc-500">03. About</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Engineering clarity with cinematic feel.
              </h2>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                {PROFILE.aboutParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="divide-y divide-white/10 border-t border-white/10 lg:col-span-7 lg:border-t-0">
              {CAPABILITIES.map((cap) => (
                <div key={cap.index} className="py-7 first:pt-0 lg:first:pt-0">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-blue-400">{cap.index}</span>
                    <div className="flex-1">
                      <h3 className="font-display text-xl font-semibold text-white">{cap.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{cap.summary}</p>
                      <p className="mt-3 font-mono text-xs text-zinc-500">{cap.tools}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Technical Stack Table */}
        <section id="stack" className="border-t border-white/8 bg-[#08090d]">
          <div className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12">
            <p className="font-mono text-xs text-zinc-500">04. Technical Stack</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Tools &amp; Craft
            </h2>

            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {STACK_GROUPS.map((group) => (
                <div
                  key={group.domain}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-center sm:gap-6"
                >
                  <span className="font-display text-base font-medium text-white sm:col-span-4">
                    {group.domain}
                  </span>
                  <span className="font-mono text-xs leading-relaxed text-zinc-400 sm:col-span-8 sm:text-sm">
                    {group.items}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="mx-auto max-w-[1280px] px-6 py-24 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-zinc-500">05. Get in Touch</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Let&apos;s build something memorable.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base">
                Open to full-stack engineering roles, AI product collaborations, and ambitious web experiences.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#0d0f14] px-5 py-4 transition-colors hover:border-white/25"
                >
                  <div className="flex items-center gap-3">
                    <Github className="h-5 w-5 text-zinc-300" />
                    <div>
                      <p className="text-sm font-semibold text-white">GitHub</p>
                      <p className="font-mono text-xs text-zinc-400">github.com/{PROFILE.handle}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>

                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#0d0f14] px-5 py-4 transition-colors hover:border-white/25"
                >
                  <div className="flex items-center gap-3">
                    <Linkedin className="h-5 w-5 text-blue-400" />
                    <div>
                      <p className="text-sm font-semibold text-white">LinkedIn</p>
                      <p className="font-mono text-xs text-zinc-400">linkedin.com/in/utkarsh-tiwari000</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="rounded-2xl border border-white/10 bg-[#0d0f14] p-6 sm:p-8"
              >
                {sent ? (
                  <div className="flex flex-col items-start gap-4 py-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <Check className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">
                        Message received
                      </h3>
                      <p className="mt-1 text-sm text-zinc-400">
                        Thanks for reaching out! You can also connect directly on LinkedIn or GitHub for the fastest reply.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-zinc-400">
                          Your name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Alex Verma"
                          className="w-full rounded-xl border border-white/10 bg-[#07090d] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-zinc-400">
                          Email address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                          placeholder="alex@company.com"
                          className="w-full rounded-xl border border-white/10 bg-[#07090d] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-zinc-400">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about your project, role, or idea..."
                        className="w-full resize-none rounded-xl border border-white/10 bg-[#07090d] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500"
                      />
                    </div>

                    {formError && <p className="text-xs font-medium text-rose-400">{formError}</p>}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
                      >
                        <span>Send Message</span>
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-white/8 px-6 py-8 lg:px-12">
          <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} {PROFILE.name}. Built with React &amp; Three.js.</p>
            <div className="flex items-center gap-6">
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-zinc-200">
                GitHub
              </a>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-zinc-200">
                LinkedIn
              </a>
              <a href="#top" className="transition-colors hover:text-zinc-200">
                Back to top
              </a>
            </div>
          </div>
        </footer>

        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      </div>
    </MotionConfig>
  );
}
