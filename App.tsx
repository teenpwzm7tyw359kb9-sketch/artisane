
import React, { useState, useEffect } from 'react';
import { ProjectData } from './types';
import { INITIAL_PROJECT_DATA } from './constants';
import { 
  HeroSlide, 
  InsightSlide, 
  ManifestoSlide, 
  RenderingSlide, 
  GallerySlide,
  MoodboardSlide, 
  TechnicalSlide,
  DeliverySlide,
  FloorPlanSlide,
  StorageSlide,
  OutroSlide 
} from './components/MagazineSlide';
import { EditorPanel } from './components/EditorPanel';
import { StudioPortal } from './components/StudioPortal';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDocFromServer, updateDoc } from 'firebase/firestore';

type AppView = 'presentation' | 'portal';

const App: React.FC = () => {
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('portal');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentView('portal');
  };

  useEffect(() => {
    const handleScroll = () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      setScrollProgress(scrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getNavTitle = (title: string) => {
    return title.split('：')[0].split(':')[0].slice(0, 4);
  };

  const handleZoom = (url: string) => setZoomImage(url);

  const handleOpenProject = (project: ProjectData) => {
    setProjectData(project);
    setCurrentView('presentation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateProject = async (newData: ProjectData) => {
    setProjectData(newData);
    if (newData.id && !newData.id.startsWith('P-')) {
      try {
        const docRef = doc(db, 'proposals', newData.id);
        const { id, ...dataToSave } = newData;
        await updateDoc(docRef, dataToSave);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `proposals/${newData.id}`);
      }
    }
  };

  if (!isAuthReady) {
    return <div className="min-h-screen flex items-center justify-center bg-[#faf9f6]">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf9f6] text-stone-900">
        <h1 className="text-4xl font-serif mb-8 italic">ARTISANE</h1>
        <button 
          onClick={handleLogin}
          className="px-8 py-3 bg-stone-900 text-white text-[10px] tracking-[0.4em] uppercase hover:bg-black transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  // 渲染原有展示视图（完全保持逻辑不动）
  const renderPresentationView = () => {
    if (!projectData) return null;
    return (
    <div className="relative">
      <div 
        className="fixed top-0 left-0 h-[2px] bg-stone-800 z-[100] transition-all duration-300"
        style={{ width: `${scrollProgress}%` }}
      />

      <nav className="fixed top-0 left-0 w-full p-6 md:p-8 flex justify-between items-start md:items-end z-40 mix-blend-difference text-white">
        <div className="flex flex-col">
          <span className="font-serif text-2xl md:text-3xl tracking-tighter cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>ARTISANE</span>
          <span className="text-[8px] tracking-[0.6em] uppercase opacity-60">Architectural Narrative</span>
        </div>
        
        <div className="hidden lg:flex items-center gap-8 xl:gap-12 text-[9px] tracking-[0.4em] uppercase overflow-x-auto no-scrollbar max-w-[70%] pb-2">
          {projectData.slides.map((slide, idx) => {
            if (slide.type === 'hero' || slide.type === 'outro') return null;
            
            return (
              <div 
                key={slide.id}
                onClick={() => scrollToSection(slide.id)}
                className="flex flex-col gap-1 group cursor-pointer flex-shrink-0"
              >
                <span className="opacity-40 group-hover:opacity-60 transition-opacity">Section</span>
                <span className="hover:opacity-100 transition-opacity whitespace-nowrap">
                  {idx < 10 ? `0${idx}` : idx}. {getNavTitle(slide.title)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentView('portal')}
            className="px-6 md:px-8 py-2 md:py-2.5 border border-white/20 hover:bg-white hover:text-black transition-all rounded-sm backdrop-blur-sm text-[9px] tracking-[0.4em] uppercase"
          >
            STUDIO HUB
          </button>
          <button 
            onClick={() => setIsEditorOpen(true)}
            className="px-6 md:px-8 py-2 md:py-2.5 bg-white text-black hover:bg-black hover:text-white transition-all rounded-sm backdrop-blur-sm text-[9px] tracking-[0.4em] uppercase"
          >
            EDIT
          </button>
        </div>
      </nav>

      <main>
        {projectData.slides.map((slide, index) => {
          const nextSlide = projectData.slides[index + 1];
          const nextSlideId = nextSlide ? nextSlide.id : undefined;

          switch (slide.type) {
            case 'hero':
              return <HeroSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} nextSlideId={nextSlideId} clientName={projectData.clientName} />;
            case 'insight':
              return <InsightSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'manifesto':
              return <ManifestoSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'floorplan':
              return <FloorPlanSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'storage':
              return <StorageSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'rendering':
              return <RenderingSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'gallery':
              return <GallerySlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'moodboard':
              return <MoodboardSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'technical':
              return <TechnicalSlide key={slide.id} slide={slide} index={index} onZoom={handleZoom} />;
            case 'delivery':
              return <DeliverySlide key={slide.id} slide={slide} index={index} />;
            case 'outro':
              return <OutroSlide key={slide.id} slide={slide} index={index} />;
            default:
              return null;
          }
        })}
      </main>

      {/* Global Lightbox */}
      {zoomImage && (
        <div 
            className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 animate-reveal cursor-zoom-out"
            onClick={() => setZoomImage(null)}
        >
            <div className="absolute top-8 right-8 cursor-pointer group p-4">
                <span className="text-stone-500 group-hover:text-white transition-colors font-mono text-xs tracking-[0.4em] uppercase">Close</span>
            </div>
            <img 
                src={zoomImage} 
                className="max-w-full max-h-full object-contain shadow-2xl" 
                alt="Zoomed view"
            />
        </div>
      )}

      <footer className="py-32 bg-stone-100 px-8 text-stone-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="text-left font-serif text-3xl text-stone-900">
                A Visionary Living Experience.<br/>
                <span className="text-stone-300">Exclusively for {projectData.clientName}.</span>
            </div>
            <div className="flex gap-20">
                <div className="flex flex-col gap-4">
                    <span className="text-[10px] uppercase tracking-widest text-stone-300">Connect</span>
                    <a href="#" className="text-stone-600 hover:text-black transition-colors font-garamond text-lg">WeChat Official</a>
                    <a href="#" className="text-stone-600 hover:text-black transition-colors font-garamond text-lg">Redbook</a>
                </div>
                <div className="flex flex-col gap-4">
                    <span className="text-[10px] uppercase tracking-widest text-stone-300">Office</span>
                    <address className="not-italic text-stone-600 font-garamond text-lg leading-relaxed">
                        Shanghai Xuhui District<br/>
                        Anfu Road 208
                    </address>
                </div>
            </div>
        </div>
      </footer>

      <EditorPanel 
        data={projectData} 
        onChange={handleUpdateProject} 
        isOpen={isEditorOpen} 
        onClose={() => setIsEditorOpen(false)} 
      />
    </div>
  );
  };

  return (
    <div className="relative selection:bg-stone-200 selection:text-stone-900 bg-[#faf9f6]">
      {currentView === 'presentation' ? (
        renderPresentationView()
      ) : (
        <StudioPortal 
          onOpenProject={handleOpenProject}
          onExit={handleLogout}
        />
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default App;
