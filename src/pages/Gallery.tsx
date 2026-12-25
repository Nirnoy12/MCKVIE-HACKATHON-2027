import React, { useState, useEffect, useRef } from 'react';
import { Camera, X, ZoomIn, Image as ImageIcon } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/mockData';
import { GalleryItem } from '../types';
import { Reveal } from '../components/Reveal';
import { FlipTile } from '../components/FlipTile';
import { SectionHeading } from '../components/SectionHeading';
import { ASSETS } from '../assets';

const categories = ['all', 'Hacking', 'Mentorship', 'Winners', 'Fun'];

/** Supplied artwork with dark backgrounds — shown on dark panels; the rest use light holo-screens. */
const isDarkArtwork = (src: string) =>
  src === ASSETS.mckvieHackathonLogo || src === ASSETS.mascotMinionChampion || src === ASSETS.cyberpunkMinionHero || src === ASSETS.cyberpunkMinionCityscape;

export const Gallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const filteredItems = GALLERY_ITEMS.filter((item) => activeCategory === 'all' || item.category === activeCategory);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedPhoto(null); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selectedPhoto]);

  return (
    <div className="relative min-h-screen overflow-hidden pt-28 pb-24">
      <div className="container-x relative-z">
        <SectionHeading
          index="09"
          label="Visual archive"
          title={<>Hackathon <span>moments</span></>}
          description="A visual record of the energy, the debugging, the brainstorming and the wins. Click any frame to open it."
          center
        />

        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`chip capitalize transition-colors ${activeCategory === cat ? '!bg-[#B76549] !text-[#EDE2D1] !border-[#B76549]' : ''}`}
              aria-pressed={activeCategory === cat}
            >
              {cat === 'all' ? 'All moments' : cat}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {filteredItems.map((item, i) => (
            <Reveal key={item.id} delay={(i % 3 + 1) as 1 | 2 | 3}>
              <FlipTile
                height={340}
                ariaLabel={`${item.title} — flip for details`}
                front={
                  <div className="h-full flex flex-col -m-6">
                    <div className={`aspect-[4/3] w-full overflow-hidden flex items-center justify-center p-2 shrink-0 ${isDarkArtwork(item.image) ? 'bg-[#EDE2D1]' : 'bg-[#F7F2E9]'}`}>
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        draggable={false}
                        className={`w-full h-full ${isDarkArtwork(item.image) ? 'object-cover' : 'object-contain'}`}
                      />
                    </div>
                    <div className="p-4 flex-1">
                      <span className="mono-label text-[#B76549] block mb-1">{item.category}</span>
                      <h3 className="text-sm font-medium text-[#514239] mb-2">{item.title}</h3>
                      <span className="mono-label">Flip for caption</span>
                    </div>
                  </div>
                }
                back={
                  <div
                    className="h-full flex flex-col"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="mono-label text-[#B76549] mb-3">{item.category}</span>
                    <h3 className="text-sm font-medium text-[#514239] mb-3">{item.title}</h3>
                    <p className="text-xs text-[#827367] leading-relaxed">{item.caption}</p>
                    <button
                      type="button"
                      onClick={() => setSelectedPhoto(item)}
                      className="btn btn--hot w-full mt-auto"
                    >
                      <ZoomIn className="w-4 h-4" /> Open preview
                    </button>
                  </div>
                }
              />
            </Reveal>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="cyber-panel hover-lift spotlight text-center py-16 mt-10">
            <ImageIcon className="w-8 h-8 text-[#B76549] mx-auto mb-3" />
            <p className="mono-label mono-label--hot mb-1">// no frames found</p>
            <p className="text-sm text-[#827367]">No moments match this category.</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-[60] bg-[#EDE2D1]/95 backdrop-blur-xl flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.title}
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="cyber-panel cyber-panel--flat w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#D9C5AD]">
              <span className="mono-label mono-label--hot">// archive frame // {selectedPhoto.category}</span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="p-2 rounded-lg border border-[#D9C5AD] text-[#B76549] hover:bg-[#EDE2D1]"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className={`flex-1 min-h-0 flex items-center justify-center p-4 ${isDarkArtwork(selectedPhoto.image) ? 'bg-[#EDE2D1]' : 'bg-[#F7F2E9]'}`}>
              <img src={selectedPhoto.image} alt={selectedPhoto.title} className={`max-h-[66vh] w-auto ${isDarkArtwork(selectedPhoto.image) ? 'object-cover' : 'object-contain'}`} />
            </div>
            <div className="p-5 border-t border-[#D9C5AD]">
              <h3 className="font-['Orbitron'] text-base font-bold text-[#514239] mb-1">{selectedPhoto.title}</h3>
              <p className="text-sm text-[#827367]">{selectedPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
