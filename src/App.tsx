import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { AtmosphereLayers } from './components/AtmosphereLayers';
import { SwarmOverlay } from './components/SwarmOverlay';
import { SectionSidebar } from './components/SectionSidebar';
import { usePageTransition, PagePixelOverlay } from './components/PagePixelTransition';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Problems } from './pages/Problems';
import { Schedule } from './pages/Schedule';
import { Events } from './pages/Events';
import { Teams } from './pages/Teams';
import { Gallery } from './pages/Gallery';
import { Sponsors } from './pages/Sponsors';
import { Contact } from './pages/Contact';
import SponsorNextSteps from './pages/SponsorNextSteps';

const AppShell: React.FC = () => {
  const { displayLocation, active } = usePageTransition();
  const location = useLocation();
  const isHome = displayLocation.pathname === '/' || location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#0B0F19]">
      {!isHome && <ScrollProgress />}
      <CustomCursor />
      <PagePixelOverlay active={active} />
      {!isHome && <AtmosphereLayers />}
      <SwarmOverlay />
      {!isHome && <SectionSidebar />}
      <Navbar />
      <main className="flex-grow relative z-10">
        <Routes location={displayLocation}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/problems" element={<Problems />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/events" element={<Events />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/sponsors" element={<Sponsors />} />
          <Route path="/sponsors/payment/:tier" element={<SponsorNextSteps />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/register" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => (
  <Router>
    <AppShell />
  </Router>
);

export default App;
