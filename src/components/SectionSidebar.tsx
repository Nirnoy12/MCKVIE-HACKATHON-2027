import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LineSidebar from './LineSidebar';

const ROUTES = ['/', '/schedule', '/events', '/teams', '/gallery', '/sponsors', '/contact'];
const LABELS = ['Home', 'Schedule', 'Events', 'Teams', 'Gallery', 'Sponsors', 'Contact'];

/** Vertical proximity-animated navigation rail (LineSidebar). */
export const SectionSidebar: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const active = Math.max(0, ROUTES.indexOf(pathname));

  return (
    <div className="fixed left-1 top-1/2 -translate-y-1/2 z-40 hidden min-[1440px]:block">
      <LineSidebar
        items={LABELS}
        accentColor="#E5FF00"
        textColor="#A0A0A0"
        markerColor="#3A3D40"
        showIndex
        showMarker
        proximityRadius={100}
        maxShift={6}
        falloff="smooth"
        markerLength={14}
        markerGap={0}
        tickScale={0.5}
        scaleTick
        itemGap={14}
        fontSize={0.6}
        smoothing={100}
        defaultActive={active}
        onItemClick={(index) => navigate(ROUTES[index])}
      />
    </div>
  );
};

export default SectionSidebar;
