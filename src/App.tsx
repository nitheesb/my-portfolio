import { lazy, Suspense, useEffect, useState } from 'react';
import Hero from './components/Hero';
import Ledger from './components/Ledger';
import CaseStudies from './components/CaseStudies';
import Timeline from './components/Timeline';
import { Principles, Services, Stack, Status } from './components/Sections';
import { Contact, Footer, Nav, ThumbDock } from './components/Chrome';
import CursorTrail from './components/CursorTrail';
import { MotionProvider } from './lib/motion';
import { useCardSpotlight } from './lib/hooks';

/**
 * The terminal easter egg is the one heavy, optional thing on the page, so it
 * is code-split and only fetched when someone actually opens it. It costs
 * nothing until then.
 */
const Terminal = lazy(() => import('./components/Terminal'));

export default function App() {
  const [terminalOpen, setTerminalOpen] = useState(false);

  useCardSpotlight(true);

  // Backtick opens the terminal, the way it does in every game and IDE.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing =
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el as HTMLElement | null)?.isContentEditable;
      if (typing) return;

      if (e.key === '`') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
      }
      if (e.key === 'Escape') setTerminalOpen(false);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  return (
    <MotionProvider>
      <div className="grain" aria-hidden="true" />
      <CursorTrail />
      <Nav />
      <ThumbDock />

      <main id="main">
        <Hero />
        <Ledger />
        <CaseStudies />
        <Status />
        <Timeline />
        <Stack />
        <Services />
        <Principles />
        <Contact />
      </main>

      <Footer />

      {terminalOpen && (
        <Suspense fallback={null}>
          <Terminal onClose={() => setTerminalOpen(false)} />
        </Suspense>
      )}
    </MotionProvider>
  );
}
