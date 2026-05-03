import React, { useState } from 'react';
import { ProjectSlide, Hotspot, DeliveryPhase, StorageCategory, FurnishingItem, MaterialItem } from '../types';

interface SlideProps {
  slide: ProjectSlide;
  index: number;
  onZoom?: (url: string) => void;
  nextSlideId?: string;
  clientName?: string;
}

const ChapterTag: React.FC<{ chapter?: string; dark?: boolean }> = ({ chapter, dark }) => (
  <div className={`flex items-center gap-4 mb-8 animate-reveal ${dark ? 'text-white/40' : 'text-stone-400'}`}>
    <div className={`h-[1px] w-12 ${dark ? 'bg-white/20' : 'bg-stone-200'}`} />
    <span className="text-[10px] tracking-[0.5em] uppercase font-mono">{chapter || 'PROJECT'}</span>
  </div>
);

export const HeroSlide: React.FC<SlideProps> = ({ slide, onZoom, nextSlideId, clientName }) => {
  const scrollToNext = () => {
    if (nextSlideId) {
      const element = document.getElementById(nextSlideId);
      element?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id={slide.id} className="min-h-screen relative flex items-center justify-center p-8 overflow-hidden bg-white">
      <div className="absolute inset-0 z-0 overflow-hidden cursor-zoom-in group" onClick={() => slide.image && onZoom?.(slide.image)}>
        <img 
          src={slide.image} 
          alt={slide.title}
          className="w-full h-full object-cover opacity-95 scale-100 transition-transform duration-[30s] group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <div className="relative z-10 text-center text-white max-w-5xl px-4 flex flex-col items-center">
        <p className="text-[10px] tracking-[0.6em] uppercase mb-6 opacity-70 animate-reveal">
          {slide.subtitle}
        </p>
        <h1 className="text-6xl md:text-9xl font-serif mb-6 leading-[1.1] animate-reveal" style={{ animationDelay: '0.2s' }}>
          {slide.title}
        </h1>
        
        {/* Presented To Section */}
        <div className="mb-12 animate-reveal flex flex-col items-center gap-3" style={{ animationDelay: '0.3s' }}>
          <div className="w-8 h-px bg-white/40" />
          <span className="text-lg md:text-xl font-serif italic tracking-widest opacity-90">
            呈送：{clientName || '尊贵业主'}
          </span>
          <div className="w-8 h-px bg-white/40" />
        </div>

        <p className="text-xl md:text-2xl font-garamond italic max-w-2xl mx-auto opacity-80 animate-reveal leading-relaxed mb-16" style={{ animationDelay: '0.4s' }}>
          {slide.content}
        </p>

        {/* Artistic Narrative Button - Refined Typography */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            scrollToNext();
          }}
          className="group relative flex flex-col items-center gap-6 animate-reveal" 
          style={{ animationDelay: '0.6s' }}
        >
          <div className="w-px h-16 bg-white/30 group-hover:h-24 transition-all duration-700 ease-out" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-xl md:text-2xl font-serif italic tracking-[0.2em] group-hover:tracking-[0.3em] transition-all duration-700">
              进入叙事空间
            </span>
            <span className="text-[9px] tracking-[0.4em] uppercase font-mono opacity-40 group-hover:opacity-100 transition-opacity">
              ENTER NARRATIVE SPACE
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};

export const InsightSlide: React.FC<SlideProps> = ({ slide, onZoom }) => (
  <section id={slide.id} className="min-h-screen bg-white py-24 px-8 md:px-24 flex items-center">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-16 items-center">
      <div className="md:col-span-5">
        <ChapterTag chapter={slide.chapter} />
        <h2 className="text-5xl md:text-6xl font-serif mb-8 text-stone-800 leading-tight">{slide.title}</h2>
        <p className="text-stone-600 text-lg leading-loose font-garamond mb-8">{slide.content}</p>
      </div>
      <div className="md:col-span-7 relative group cursor-zoom-in" onClick={() => slide.image && onZoom?.(slide.image)}>
        <div className="aspect-[4/5] overflow-hidden shadow-2xl">
          <img src={slide.image} className="w-full h-full object-cover grayscale transition-all duration-[2s] group-hover:grayscale-0 group-hover:scale-105" alt="Insight" />
        </div>
      </div>
    </div>
  </section>
);

export const ManifestoSlide: React.FC<SlideProps> = ({ slide, onZoom }) => (
  <section id={slide.id} className="min-h-screen flex flex-col md:flex-row bg-[#1a1a1a]">
    <div className="w-full md:w-1/2 p-12 md:p-32 flex flex-col justify-center text-white relative">
      <ChapterTag chapter={slide.chapter} dark />
      <h2 className="text-5xl md:text-7xl font-serif mb-10 leading-tight text-stone-100">{slide.title}</h2>
      <div className="space-y-6 text-stone-400 leading-relaxed text-lg md:text-xl font-garamond italic">
        {slide.content.split('\n').map((para, i) => <p key={i}>{para}</p>)}
      </div>
    </div>
    <div className="w-full md:w-1/2 h-[50vh] md:h-auto overflow-hidden cursor-zoom-in" onClick={() => slide.image && onZoom?.(slide.image)}>
      <img src={slide.image} className="w-full h-full object-cover opacity-80 transition-all duration-[3s] hover:opacity-100" alt="Manifesto" />
    </div>
  </section>
);

export const FloorPlanSlide: React.FC<SlideProps> = ({ slide, onZoom }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = (x / rect.width) * 100;
    setSliderPosition(percentage);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseUp = () => setIsDragging(false);

  React.useEffect(() => {
    if (isDragging) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    } else {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <section id={slide.id} className="min-h-screen bg-stone-50 py-24 px-8 md:px-24 flex items-center">
      <div className="max-w-[1400px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        <div className="lg:col-span-4">
          <ChapterTag chapter={slide.chapter} />
          <h2 className="text-5xl font-serif mb-8 text-stone-900 leading-none">{slide.title}</h2>
          <p className="text-stone-600 font-garamond text-xl leading-relaxed italic mb-8">{slide.content}</p>
          
          <div className="flex gap-8 mt-12 pt-12 border-t border-stone-200">
             <div>
                <p className="text-[9px] uppercase tracking-widest text-stone-400 mb-2">Area / 面积</p>
                <p className="text-3xl font-serif text-stone-900">{slide.area} <span className="text-sm italic text-stone-400">m²</span></p>
             </div>
             <div>
                <p className="text-[9px] uppercase tracking-widest text-stone-400 mb-2">Layout / 居室</p>
                <p className="text-3xl font-serif text-stone-900">{slide.layout} <span className="text-sm italic text-stone-400">Rooms</span></p>
             </div>
          </div>
        </div>
        <div className="lg:col-span-8 relative">
          <div className="relative aspect-[4/3] bg-white shadow-2xl p-4 md:p-8 rounded-sm border border-stone-100">
             <div 
                ref={containerRef}
                className="relative w-full h-full overflow-hidden cursor-ew-resize select-none"
                onMouseDown={(e) => { setIsDragging(true); handleMove(e.clientX); }}
                onMouseMove={handleMouseMove}
                onTouchStart={(e) => { setIsDragging(true); handleMove(e.touches[0].clientX); }}
                onTouchMove={handleTouchMove}
             >
                {/* Proposed Plan (Base) */}
                <img 
                  src={slide.proposedPlan} 
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                  alt="Proposed Plan"
                />
                
                {/* Original Plan (Overlay with clip-path) */}
                <div 
                  className="absolute inset-0 w-full h-full overflow-hidden"
                  style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
                >
                  <img 
                    src={slide.originalPlan} 
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                    alt="Original Plan"
                  />
                </div>

                {/* Slider Handle */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-stone-900 z-20"
                  style={{ left: `${sliderPosition}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white border border-stone-200 rounded-full shadow-lg flex items-center justify-center pointer-events-none">
                    <div className="flex gap-1">
                      <div className="w-0.5 h-3 bg-stone-300 rounded-full" />
                      <div className="w-0.5 h-3 bg-stone-300 rounded-full" />
                    </div>
                  </div>
                </div>
                
                {/* Labels */}
                <div className="absolute top-6 left-6 bg-white/90 backdrop-blur px-3 py-1.5 text-[9px] tracking-widest uppercase font-mono shadow-sm z-30 pointer-events-none">
                  Original
                </div>
                <div className="absolute top-6 right-6 bg-stone-900/90 backdrop-blur text-white px-3 py-1.5 text-[9px] tracking-widest uppercase font-mono shadow-sm z-30 pointer-events-none">
                  Proposed
                </div>
             </div>
             
             {/* Zoom Buttons */}
             <div className="absolute bottom-12 right-12 flex gap-2 z-40">
                <button onClick={() => slide.originalPlan && onZoom?.(slide.originalPlan)} className="w-10 h-10 bg-white shadow-lg rounded-full flex items-center justify-center text-stone-400 hover:text-stone-900 transition-colors" title="Zoom Original">
                   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"/></svg>
                </button>
                <button onClick={() => slide.proposedPlan && onZoom?.(slide.proposedPlan)} className="w-10 h-10 bg-stone-900 shadow-lg rounded-full flex items-center justify-center text-white hover:bg-black transition-colors" title="Zoom Proposed">
                   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"/></svg>
                </button>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const StorageSlide: React.FC<SlideProps> = ({ slide, onZoom }) => {
  const totalVolume = slide.storageCategories?.reduce((acc, cat) => {
    const num = parseFloat(cat.volume.replace(/[^\d.]/g, ''));
    return isNaN(num) ? acc : acc + num;
  }, 0).toFixed(1);

  return (
    <section id={slide.id} className="min-h-screen bg-white py-32 px-8 md:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-20 items-start">
        <div className="w-full md:w-1/3 md:sticky md:top-32">
          <ChapterTag chapter={slide.chapter} />
          <h2 className="text-5xl font-serif mb-8 text-stone-900 leading-tight">{slide.title}</h2>
          <p className="text-stone-600 font-garamond text-xl leading-relaxed italic mb-12">{slide.content}</p>
          
          {/* Total Volume Summary Card */}
          <div className="bg-stone-50 border border-stone-100 p-8 rounded-sm mt-12 animate-reveal shadow-sm" style={{ animationDelay: '0.4s' }}>
             <p className="text-[10px] tracking-[0.4em] uppercase text-stone-400 mb-6 font-mono">Total Capacity / 总容量</p>
             <div className="flex items-baseline gap-2">
                <span className="text-6xl font-serif text-stone-900">{totalVolume || '0.0'}</span>
                <span className="text-xl font-serif italic text-stone-400">m³</span>
             </div>
             <div className="mt-8 pt-8 border-t border-stone-200">
                <p className="text-sm text-stone-500 font-garamond leading-relaxed italic">
                  “收纳不应只是物品的囤积，而是生活秩序的艺术化重构。我们为本案建立的立体收纳系统，旨在消解日常生活的琐碎感。”
                </p>
             </div>
          </div>
        </div>
        <div className="w-full md:w-2/3 space-y-24">
          {slide.storageCategories?.map((cat, idx) => (
            <div key={cat.id} className="group grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
              <div className={`md:col-span-7 overflow-hidden aspect-[16/9] bg-stone-100 cursor-zoom-in ${idx % 2 === 1 ? 'md:order-2' : ''}`} onClick={() => cat.image && onZoom?.(cat.image)}>
                <img src={cat.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 grayscale hover:grayscale-0" />
              </div>
              <div className="md:col-span-5">
                <h3 className="text-2xl font-serif italic text-stone-800 mb-2">{cat.zone} ({cat.volume})</h3>
                <p className="text-stone-500 font-garamond text-lg leading-relaxed">{cat.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const RenderingSlide: React.FC<SlideProps> = ({ slide, onZoom }) => {
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);
  const [showFurnishing, setShowFurnishing] = useState(false);

  return (
    <section id={slide.id} className="min-h-screen bg-black relative flex flex-col justify-end overflow-hidden group">
      <div className="absolute inset-0 overflow-hidden cursor-zoom-in" onClick={() => slide.image && onZoom?.(slide.image)}>
        <img src={slide.image} className="w-full h-full object-cover opacity-70 transition-transform duration-[30s] group-hover:scale-110" alt="Rendering" />
        {slide.hotspots?.map((hs, i) => (
          <div key={i} className="absolute z-20 pointer-events-auto" style={{ left: `${hs.x}%`, top: `${hs.y}%` }} onMouseEnter={() => setActiveHotspot(hs)} onMouseLeave={() => setActiveHotspot(null)}>
            <div className="relative">
              <div className="absolute inset-0 w-8 h-8 -translate-x-1/2 -translate-y-1/2 bg-white/20 rounded-full animate-ping" />
              <div className="w-6 h-6 -translate-x-1/2 -translate-y-1/2 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/50" />
            </div>
            {activeHotspot === hs && (
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-6 w-72 p-8 bg-white/95 backdrop-blur-2xl shadow-2xl animate-reveal border border-white/20 pointer-events-none">
                <p className="font-serif text-xl text-black mb-2 italic">{hs.label}</p>
                <p className="text-sm text-stone-500 leading-relaxed font-garamond">{hs.description}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <button 
        onClick={() => setShowFurnishing(!showFurnishing)} 
        className="absolute top-32 right-8 z-30 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-sm transition-all text-[9px] tracking-[0.4em] uppercase pointer-events-auto"
      >
        {showFurnishing ? 'Close Inventory' : 'Soft Furnishing List'}
      </button>

      <div className={`fixed inset-y-0 right-0 w-full md:w-[450px] bg-white/95 backdrop-blur-2xl z-50 p-12 shadow-[-20px_0_60px_rgba(0,0,0,0.3)] transition-transform duration-700 ease-in-out ${showFurnishing ? 'translate-x-0' : 'translate-x-full'}`}>
         <div className="h-full flex flex-col relative">
            <button 
                onClick={() => setShowFurnishing(false)}
                className="absolute top-4 right-4 p-4 text-stone-300 hover:text-stone-900 transition-colors z-[60]"
            >
                <span className="text-[10px] uppercase tracking-[0.2em] font-mono">Close ✕</span>
            </button>
            
            <div className="mb-12">
                <p className="text-[10px] tracking-[0.6em] uppercase text-stone-400 mb-4">Inventory List</p>
                <h3 className="text-4xl font-serif text-stone-900 mb-2">软装清单</h3>
                <div className="w-12 h-1 bg-stone-900" />
            </div>

            <div className="flex-1 overflow-y-auto pr-4 space-y-10 custom-scrollbar">
                {slide.furnishingItems?.map((item, idx) => (
                    <div key={item.id} className="animate-reveal" style={{ animationDelay: `${idx * 0.1}s` }}>
                        <div className="flex justify-between items-baseline gap-4 mb-2">
                            <h4 className="text-xl font-serif text-stone-800">{item.name}</h4>
                            <div className="flex-1 border-b border-dotted border-stone-200 mb-1.5" />
                            <span className="text-xs uppercase tracking-widest text-stone-500 font-mono">{item.brand}</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-stone-400 uppercase tracking-[0.2em]">
                            <span>{item.category}</span>
                            <span className="opacity-60">{item.material}</span>
                        </div>
                    </div>
                ))}
            </div>
         </div>
      </div>

      <div className="relative z-10 p-12 md:p-24 pointer-events-none">
        <div className="max-w-3xl bg-black/40 backdrop-blur-xl p-12 border-l border-white/30 transform transition-transform duration-1000 group-hover:-translate-y-4">
          <ChapterTag chapter={slide.chapter} dark />
          <h2 className="text-white text-5xl md:text-6xl font-serif mb-8 leading-tight">{slide.title}</h2>
          <p className="text-white/70 font-garamond text-xl md:text-2xl leading-relaxed italic max-w-xl">{slide.content}</p>
        </div>
      </div>
    </section>
  );
};

export const GallerySlide: React.FC<SlideProps> = ({ slide, onZoom }) => (
  <section id={slide.id} className="min-h-screen bg-white py-32 px-8 md:px-24">
    <div className="max-w-7xl mx-auto mb-24">
       <ChapterTag chapter={slide.chapter} />
       <h2 className="text-5xl md:text-6xl font-serif mb-8">{slide.title}</h2>
       <p className="text-stone-600 font-garamond text-2xl leading-loose italic max-w-3xl">{slide.content}</p>
    </div>
    <div className="flex flex-col gap-32 max-w-7xl mx-auto">
      {slide.galleryCategories?.map((category, idx) => (
        <div key={category.id} className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t border-stone-100 pt-16">
          <div className="md:col-span-4 self-start md:sticky md:top-32">
             <h3 className="text-3xl font-serif mb-6 italic text-stone-800">{category.title}</h3>
             <p className="text-stone-500 font-garamond text-lg leading-relaxed">{category.description}</p>
          </div>
          <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
             {category.images.map((img, imgIdx) => (
                <div key={imgIdx} onClick={() => onZoom?.(img)} className={`overflow-hidden relative group cursor-zoom-in ${imgIdx === 0 ? 'md:col-span-2 aspect-video' : 'md:col-span-1 aspect-[3/4]'}`}>
                   <img src={img} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105" />
                </div>
             ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const MoodboardSlide: React.FC<SlideProps> = ({ slide, onZoom }) => {
  const materials = slide.materialItems || [];
  const images = slide.images || [];

  return (
    <section id={slide.id} className="min-h-screen bg-[#faf9f6] py-32 px-8 md:px-24 flex flex-col items-center overflow-x-hidden">
      <div className="max-w-[1600px] w-full grid grid-cols-1 lg:grid-cols-2 gap-24 items-start mb-32">
        
        {/* Left: Narrative & Swatches */}
        <div className="flex flex-col h-full justify-between py-8">
          <div>
            <ChapterTag chapter={slide.chapter} />
            <h2 className="text-6xl md:text-7xl font-serif mb-12 text-stone-900 leading-tight">
              {slide.title}
            </h2>
            <div className="w-24 h-[2px] bg-stone-900 mb-12" />
            <p className="text-stone-500 font-garamond text-2xl md:text-3xl leading-relaxed italic max-w-xl mb-16">
              {slide.content}
            </p>
          </div>

          <div className="space-y-12">
            <div className="flex items-center gap-6">
              <span className="text-[10px] tracking-[0.4em] uppercase text-stone-400 font-mono">Tactile Palette</span>
              <div className="flex -space-x-4">
                {materials.map((m, i) => (
                  <div 
                    key={i} 
                    className="w-12 h-12 rounded-full border-4 border-white shadow-xl hover:-translate-y-2 transition-transform duration-500 cursor-pointer"
                    style={{ backgroundColor: m.color }}
                    title={m.name}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-12 gap-y-8 border-t border-stone-200 pt-12">
              {materials.map((m, i) => (
                <div key={m.id} className="group cursor-default">
                  <div className="flex items-center gap-4 mb-2">
                    <span className="font-mono text-[9px] text-stone-300">0{i+1}</span>
                    <h4 className="font-serif italic text-xl group-hover:text-stone-400 transition-colors">{m.name}</h4>
                  </div>
                  <div className="flex justify-between text-[10px] uppercase tracking-widest text-stone-400 border-b border-stone-100 pb-2">
                    <span>{m.type}</span>
                    <span className="opacity-50">{m.origin}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Asymmetric Collage (First 4 Images) */}
        <div className="relative h-[80vh] min-h-[600px] w-full">
          {/* Main Large Image */}
          {images[0] && (
            <div 
              className="absolute top-0 right-0 w-[80%] aspect-[3/4] overflow-hidden shadow-2xl cursor-zoom-in group z-10"
              onClick={() => onZoom?.(images[0])}
            >
              <img 
                src={images[0]} 
                className="w-full h-full object-cover grayscale transition-all duration-[2s] group-hover:grayscale-0 group-hover:scale-105" 
                alt="Material 1"
              />
              <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-transparent transition-colors" />
            </div>
          )}

          {/* Overlapping Image 2 */}
          {images[1] && (
            <div 
              className="absolute bottom-12 left-0 w-[45%] aspect-square overflow-hidden shadow-2xl cursor-zoom-in group z-20 border-[12px] border-white"
              onClick={() => onZoom?.(images[1])}
            >
              <img 
                src={images[1]} 
                className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" 
                alt="Material 2"
              />
            </div>
          )}

          {/* Floating Image 3 */}
          {images[2] && (
            <div 
              className="absolute top-[15%] -left-12 w-[30%] aspect-[4/5] overflow-hidden shadow-xl cursor-zoom-in group z-0 opacity-40 hover:opacity-100 transition-opacity duration-700"
              onClick={() => onZoom?.(images[2])}
            >
              <img 
                src={images[2]} 
                className="w-full h-full object-cover" 
                alt="Material 3"
              />
            </div>
          )}

          {/* Fourth Image */}
          {images[3] && (
             <div 
                className="absolute -bottom-8 right-[5%] w-[35%] aspect-[3/2] overflow-hidden shadow-lg cursor-zoom-in group z-30 border-8 border-white"
                onClick={() => onZoom?.(images[3])}
             >
                <img 
                    src={images[3]} 
                    className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                    alt="Material 4"
                />
             </div>
          )}

          <div className="absolute top-1/2 -right-8 w-px h-64 bg-stone-200 z-0" />
          <div className="absolute top-[10%] right-[10%] text-stone-100 font-serif text-[180px] leading-none select-none -z-10 opacity-20 group-hover:opacity-10 transition-opacity">
            M
          </div>
        </div>
      </div>

      {/* Supplementary Materials Grid (Images 5+) */}
      {images.length > 4 && (
        <div className="max-w-[1600px] w-full border-t border-stone-200 pt-24 pb-32">
          <div className="flex justify-between items-end mb-16">
            <div className="max-w-xl">
               <p className="text-[10px] tracking-[0.4em] uppercase text-stone-400 mb-4 font-mono">Extended Collection</p>
               <h3 className="text-4xl font-serif italic text-stone-800">补充物料与工艺细节</h3>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
            {images.slice(4).map((img, idx) => (
              <div 
                key={idx + 4} 
                className="group aspect-square bg-stone-100 overflow-hidden relative cursor-zoom-in shadow-sm hover:shadow-xl transition-all duration-700"
                onClick={() => onZoom?.(img)}
              >
                <img 
                  src={img} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110" 
                  alt={`Material Detail ${idx + 5}`} 
                />
                <div className="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/10 transition-colors" />
                <span className="absolute bottom-4 left-4 text-[9px] font-mono text-white opacity-0 group-hover:opacity-100 tracking-widest transition-opacity bg-black/50 px-2 py-1">DETAIL 0{idx + 5}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export const TechnicalSlide: React.FC<SlideProps> = ({ slide, onZoom }) => (
  <section id={slide.id} className="min-h-screen bg-white py-24 px-8 md:px-24 flex items-center">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-24">
      <div className="w-full md:w-2/5 flex flex-col justify-center">
        <ChapterTag chapter={slide.chapter} />
        <h2 className="text-5xl font-serif mb-12 leading-tight">隐蔽美学：交付的艺术</h2>
        <p className="text-stone-600 text-lg leading-loose font-garamond">{slide.content}</p>
      </div>
      <div className="w-full md:w-3/5 bg-stone-100 relative group overflow-hidden shadow-2xl cursor-zoom-in" onClick={() => slide.image && onZoom?.(slide.image)}>
        <img src={slide.image} className="w-full h-full object-cover mix-blend-multiply opacity-60 transition-transform duration-[5s] group-hover:scale-110" alt="Technical" />
      </div>
    </div>
  </section>
);

export const DeliverySlide: React.FC<SlideProps> = ({ slide }) => {
  const phases = slide.deliveryPhases || [];
  const totalWeeks = Math.max(...phases.map(p => (p.startWeek || 0) + (p.durationWeeks || 0)), 24);

  return (
    <section id={slide.id} className="min-h-screen bg-[#111] text-stone-200 py-32 px-8 md:px-24 flex flex-col justify-center">
        <div className="max-w-7xl mx-auto w-full">
            <ChapterTag chapter={slide.chapter} dark />
            <h2 className="text-5xl md:text-6xl font-serif mb-8 text-white">{slide.title}</h2>
            <p className="text-stone-400 font-garamond text-2xl leading-loose italic max-w-3xl mb-20">{slide.content}</p>
            <div className="space-y-12">
                {phases.map((phase) => (
                    <div key={phase.id} className="group relative">
                        <div className="flex justify-between mb-4">
                            <span className="font-serif text-lg text-stone-500 group-hover:text-white transition-colors">{phase.phase}</span>
                            <span className="font-mono text-xs opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">Week {phase.startWeek} - {phase.startWeek + phase.durationWeeks}</span>
                        </div>
                        <div className="h-2 w-full bg-stone-900/50 rounded-sm relative overflow-hidden">
                            <div className="h-full absolute top-0 bg-stone-800 group-hover:bg-white transition-all duration-500" style={{ left: `${((phase.startWeek || 0) / totalWeeks) * 100}%`, width: `${((phase.durationWeeks || 0) / totalWeeks) * 100}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
  );
};

export const OutroSlide: React.FC<SlideProps> = ({ slide }) => (
  <section id={slide.id} className="min-h-screen bg-[#0d0d0d] flex flex-col items-center justify-center p-8 text-white text-center">
    <div className="max-w-3xl animate-reveal">
      <h2 className="text-5xl md:text-8xl font-serif mb-16 italic leading-[1.1] text-stone-200">{slide.title}</h2>
      <p className="text-stone-500 font-garamond text-2xl md:text-3xl leading-relaxed mb-20 italic">{slide.content}</p>
      <div className="text-[10px] tracking-[0.8em] uppercase text-white/20">Artisane Design Group</div>
    </div>
  </section>
);
