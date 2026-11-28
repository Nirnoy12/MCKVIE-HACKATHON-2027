import React, { useState } from 'react';
import { Camera, X, ZoomIn } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/mockData';
import { GalleryItem } from '../types';

export const Gallery: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  const categories = ['all', 'Hacking', 'Mentorship', 'Winners', 'Fun'];

  const filteredItems = GALLERY_ITEMS.filter(
    (item) => activeCategory === 'all' || item.category === activeCategory
  );

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7A81B]/10 border border-[#F7A81B]/40 text-[#F7A81B] text-xs font-semibold mb-4">
          <Camera className="w-3.5 h-3.5" />
          <span>Moments & Memories</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#F4F6F9] tracking-tight mb-4">
          Hackathon Moments Gallery
        </h1>
        <p className="text-[#6E7785] text-sm sm:text-base leading-relaxed">
          Relive the energy, intense midnight debugging, whiteboard brainstorming, and triumphs from previous editions of the MCKVIE Hackathon series.
        </p>

        {/* Filter */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all ${
                activeCategory === cat
                  ? 'bg-[#F7A81B] text-[#0D0E12] font-bold shadow-lg shadow-[#F7A81B]/20'
                  : 'bg-[#141C2B] border border-[#6E7785]/25 text-[#6E7785] hover:text-[#F4F6F9] hover:border-[#F7A81B]/40'
              }`}
            >
              {cat === 'all' ? 'All Moments' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Masonry / Photo Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedPhoto(item)}
            className="group relative rounded-2xl overflow-hidden bg-[#141C2B] border border-[#6E7785]/25 cursor-pointer hover:border-[#F7A81B]/60 transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-[#F7A81B]/10"
          >
            <div className="aspect-[4/3] w-full overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/50 to-transparent opacity-85 group-hover:opacity-95 transition-opacity flex flex-col justify-end p-5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#F7A81B] mb-1">
                {item.category}
              </span>
              <h3 className="text-sm font-bold text-[#F4F6F9] mb-1 group-hover:text-[#F7A81B] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-[#6E7785] line-clamp-2">{item.caption}</p>

              <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-[#0D0E12]/80 text-[#F4F6F9] opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-4 h-4 text-[#F7A81B]" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#0D0E12]/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#141C2B] border border-[#6E7785]/30 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#0D0E12]/80 hover:bg-[#0D0E12] text-[#F4F6F9] transition-colors"
              aria-label="Close Preview"
            >
              <X className="w-6 h-6 text-[#F7A81B]" />
            </button>
            <div className="max-h-[75vh] overflow-hidden bg-[#0D0E12] flex items-center justify-center">
              <img
                src={selectedPhoto.image}
                alt={selectedPhoto.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="p-6 bg-[#141C2B] border-t border-[#6E7785]/20">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-bold text-[#F7A81B] uppercase">
                  {selectedPhoto.category}
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#F4F6F9] mb-1">{selectedPhoto.title}</h3>
              <p className="text-sm text-[#6E7785]">{selectedPhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
