import React from 'react';
import FlipCard from './FlipCard';

interface FlipTileProps {
  front: React.ReactNode;
  back: React.ReactNode;
  ariaLabel: string;
  height?: number | string;
  className?: string;
}

/** Themed FlipCard wrapper — uses the supplied physics and interaction defaults. */
export const FlipTile: React.FC<FlipTileProps> = ({
  front,
  back,
  ariaLabel,
  height = 320,
  className = '',
}) => (
  <FlipCard
    front={<div className="w-full h-full p-6 flex flex-col">{front}</div>}
    back={<div className="w-full h-full p-6 flex flex-col">{back}</div>}
    axis="y"
    flipOnClick
    flipOnHover
    draggable
    dragDistance={0}
    tilt
    tiltMax={12}
    glare
    glareOpacity={0.22}
    hoverScale={1.03}
    perspective={1100}
    stiffness={170}
    damping={20}
    width="100%"
    height={height}
    radius={16}
    background="#111313"
    color="#F5F5F5"
    shadow
    shadowColor="#000000"
    shadowOpacity={0.45}
    ariaLabel={ariaLabel}
    className={className}
  />
);

export default FlipTile;
