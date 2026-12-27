import { useEffect, useState } from 'react';
import {
  CURATED_PROJECTS,
  PROFILE,
  formatRepoTitle,
  inferCategory,
  pickMotifAndAccent,
  type PortfolioProject,
} from '../data/portfolioData';

interface GitHubUserResponse {
  name?: string | null;
  bio?: string | null;
  public_repos?: number;
  followers?: number;
  following?: number;
  location?: string | null;
  html_url?: string;
}

interface GitHubRepoResponse {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  fork: boolean;
  pushed_at: string;
}

export interface GitHubState {
  status: 'loading' | 'live' | 'fallback';
  publicRepos: number | null;
  followers: number | null;
  bio: string | null;
  location: string | null;
  projects: PortfolioProject[];
}

export function useGitHubProfile(username: string = PROFILE.githubUsername): GitHubState {
  const [state, setState] = useState<GitHubState>({
    status: 'loading',
    publicRepos: null,
    followers: null,
    bio: null,
    location: null,
    projects: CURATED_PROJECTS,
  });

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);

    async function load() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=12`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          setState((prev) => ({ ...prev, status: 'fallback' }));
          return;
        }

        const user = (await userRes.json()) as GitHubUserResponse;
        const repos = (await reposRes.json()) as GitHubRepoResponse[];
        const ownRepos = repos.filter((r) => !r.fork);

        // Merge curated metadata with live GitHub repository telemetry
        const usedRepoNames = new Set<string>();
        const mergedCurated = CURATED_PROJECTS.map((proj) => {
          if (!proj.repoName) return proj;
          const match = ownRepos.find((r) => r.name.toLowerCase() === proj.repoName!.toLowerCase());
          if (!match) return proj;
          usedRepoNames.add(match.name.toLowerCase());
          return {
            ...proj,
            stars: match.stargazers_count,
            forks: match.forks_count,
            language: match.language || proj.language,
            year: match.pushed_at ? String(new Date(match.pushed_at).getFullYear()) : proj.year,
            liveUrl: match.homepage && match.homepage.startsWith('http') ? match.homepage : proj.liveUrl,
            githubUrl: match.html_url,
            isLiveFromGitHub: true,
          };
        });

        const additionalLive: PortfolioProject[] = ownRepos
          .filter((r) => !usedRepoNames.has(r.name.toLowerCase()))
          .filter((r) => r.name.toLowerCase() !== username.toLowerCase())
          .slice(0, 6)
          .map((repo, idx) => {
            const { motif, accentHex } = pickMotifAndAccent(idx);
            const lang = repo.language || 'Code';
            const rawDesc = repo.description?.trim() || `Public repository built with ${lang} by ${username}.`;
            const stack = Array.from(
              new Set([lang, ...(repo.topics || []).slice(0, 4).map((t) => formatRepoTitle(t))]),
            ).filter(Boolean);
            return {
              id: `gh-${repo.id}`,
              title: formatRepoTitle(repo.name),
              repoName: repo.name,
              category: inferCategory(repo.name, rawDesc, lang),
              year: repo.pushed_at ? String(new Date(repo.pushed_at).getFullYear()) : '2026',
              tagline: rawDesc,
              description: rawDesc,
              highlights: [
                `Active public repository hosted at github.com/${username}/${repo.name}`,
                `Primary language: ${lang}`,
                repo.stargazers_count > 0
                  ? `Community traction: ${repo.stargazers_count} star(s) and ${repo.forks_count} fork(s)`
                  : 'Open-source codebase available to explore on GitHub',
              ],
              stack: stack.length > 0 ? stack : [lang],
              githubUrl: repo.html_url,
              liveUrl: repo.homepage && repo.homepage.startsWith('http') ? repo.homepage : undefined,
              stars: repo.stargazers_count,
              forks: repo.forks_count,
              language: lang,
              motif,
              accentHex,
              isLiveFromGitHub: true,
            };
          });

        const combined = [...mergedCurated, ...additionalLive];
        setState({
          status: 'live',
          publicRepos: typeof user.public_repos === 'number' ? user.public_repos : ownRepos.length,
          followers: typeof user.followers === 'number' ? user.followers : null,
          bio: user.bio || null,
          location: user.location || null,
          projects: combined,
        });
      } catch {
        setState((prev) => ({ ...prev, status: 'fallback' }));
      } finally {
        window.clearTimeout(timeout);
      }
    }

    load();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [username]);

  return state;
}
