import { useCallback, useState } from 'react';
import Header from './components/Header';
import ProjectDialog from './components/ProjectDialog';
import Hero from './sections/Hero';
import Reel from './sections/Reel';
import Work from './sections/Work';
import Systems from './sections/Systems';
import About from './sections/About';
import Contact from './sections/Contact';
import { PROJECTS } from './data/projects';

export default function App() {
  const [project, setProject] = useState(null);

  const close = useCallback(() => setProject(null), []);
  const navigate = useCallback((step) => {
    setProject((cur) => {
      if (!cur) return cur;
      const i = PROJECTS.findIndex((p) => p.id === cur.id);
      return PROJECTS[(i + step + PROJECTS.length) % PROJECTS.length];
    });
  }, []);

  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to work
      </a>
      <Header />
      <main>
        <Hero />
        <Reel onOpen={setProject} />
        <Work onOpen={setProject} />
        <Systems />
        <About />
        <Contact />
      </main>
      <ProjectDialog project={project} onClose={close} onNavigate={navigate} />
    </>
  );
}
