import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { RouteWipe } from './components/RouteWipe';
import { AtmosphereLayers } from './components/AtmosphereLayers';
import { SwarmOverlay } from './components/SwarmOverlay';
import { SectionSidebar } from './components/SectionSidebar';
import { Home } from './pages/Home';
import { Schedule } from './pages/Schedule';
import { Events } from './pages/Events';
import { Teams } from './pages/Teams';
import { Gallery } from './pages/Gallery';
import { Sponsors } from './pages/Sponsors';
import { Contact } from './pages/Contact';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
};

export const App: React.FC = () => (
  <Router>
    <ScrollToTop />
    <div className="min-h-screen flex flex-col bg-[#080909] text-[#F5F5F5]">
      <ScrollProgress />
      <CustomCursor />
      <RouteWipe />
      <AtmosphereLayers />
      <SwarmOverlay />
      <SectionSidebar />
      <Navbar />
      <main className="flex-grow relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/events" element={<Events />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/sponsors" element={<Sponsors />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  </Router>
);

export default App;
