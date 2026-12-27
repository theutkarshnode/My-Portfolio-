import { useEffect, useState } from 'react';
import PortfolioApp from './components/PortfolioApp';
import StudyFlowApp from './components/StudyFlowApp';

const DEFAULT_VIEW = String(import.meta.env.VITE_DEFAULT_VIEW ?? '').toLowerCase();

function detectPortfolioRoute(): boolean {
  if (typeof window === 'undefined') return DEFAULT_VIEW === 'portfolio';
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'studyflow') return false;
  if (
    params.get('view') === 'portfolio' ||
    window.location.hash.toLowerCase().startsWith('#portfolio') ||
    window.location.pathname.toLowerCase().startsWith('/portfolio')
  ) {
    return true;
  }
  return DEFAULT_VIEW === 'portfolio';
}

export default function App() {
  const [showPortfolio, setShowPortfolio] = useState<boolean>(() => detectPortfolioRoute());

  useEffect(() => {
    const sync = () => setShowPortfolio(detectPortfolioRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  return showPortfolio ? <PortfolioApp /> : <StudyFlowApp />;
}
