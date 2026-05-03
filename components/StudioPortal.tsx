
import React, { useState, useEffect } from 'react';
import { MOCK_PROPOSALS, MOCK_PORTFOLIO, MOCK_BOOKINGS, MOCK_AGENDA, INITIAL_PROJECT_DATA } from '../constants';
import { ProjectData, PortfolioProject, Booking, AgendaEvent, AIImage } from '../types';
import { GoogleGenAI } from "@google/genai";
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, where, addDoc, doc, deleteDoc } from 'firebase/firestore';
import { narrativeService } from '../geminiService';

interface StudioPortalProps {
  onOpenProject: (project: ProjectData) => void;
  onExit: () => void;
}

export const StudioPortal: React.FC<StudioPortalProps> = ({ onOpenProject, onExit }) => {
  const [activeTab, setActiveTab] = useState<'proposals' | 'portfolio' | 'bookings' | 'agenda' | 'system'>('proposals');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  
  const [aiProposalPrompt, setAiProposalPrompt] = useState('');
  const [isGeneratingProposal, setIsGeneratingProposal] = useState(false);

  const [proposals, setProposals] = useState<ProjectData[]>(MOCK_PROPOSALS);
  const [portfolio, setPortfolio] = useState<PortfolioProject[]>(MOCK_PORTFOLIO);
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [agenda, setAgenda] = useState<AgendaEvent[]>(MOCK_AGENDA);
  const [aiImages, setAiImages] = useState<AIImage[]>([]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;

    const unsubProposals = onSnapshot(query(collection(db, 'proposals'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectData));
      // If no proposals in DB, show mock data
      if (data.length > 0) {
        setProposals(data);
      }
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'proposals'));

    const unsubPortfolio = onSnapshot(query(collection(db, 'portfolio'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PortfolioProject));
      if (data.length > 0) setPortfolio(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'portfolio'));

    const unsubBookings = onSnapshot(query(collection(db, 'bookings'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      if (data.length > 0) setBookings(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'bookings'));

    const unsubAgenda = onSnapshot(query(collection(db, 'agenda'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AgendaEvent));
      if (data.length > 0) setAgenda(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'agenda'));

    const unsubAIImages = onSnapshot(query(collection(db, 'ai_images'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AIImage));
      setAiImages(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'ai_images'));

    return () => {
      unsubProposals();
      unsubPortfolio();
      unsubBookings();
      unsubAgenda();
      unsubAIImages();
    };
  }, []);

  const handleCreateProposal = async () => {
    if (!auth.currentUser) return;
    try {
      const newProposal = {
        ...INITIAL_PROJECT_DATA,
        id: undefined, // Let Firestore generate ID
        clientName: "新客户",
        projectName: "未命名提案",
        status: "draft",
        lastEdited: new Date().toISOString().split('T')[0],
        uid: auth.currentUser.uid
      };
      const docRef = await addDoc(collection(db, 'proposals'), newProposal);
      onOpenProject({ ...newProposal, id: docRef.id } as ProjectData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'proposals');
    }
  };

  const handleGenerateAIProposal = async () => {
    if (!aiProposalPrompt.trim() || !auth.currentUser) return;
    setIsGeneratingProposal(true);
    try {
      const generatedData = await narrativeService.generateFullProposal(aiProposalPrompt);
      
      const newProposal = {
        ...INITIAL_PROJECT_DATA,
        ...generatedData,
        id: undefined, // Let Firestore generate ID
        status: "draft",
        lastEdited: new Date().toISOString().split('T')[0],
        uid: auth.currentUser.uid
      };
      
      const docRef = await addDoc(collection(db, 'proposals'), newProposal);
      onOpenProject({ ...newProposal, id: docRef.id } as ProjectData);
    } catch (error) {
      console.error("Failed to generate proposal:", error);
      alert("生成提案失败，请稍后重试。");
    } finally {
      setIsGeneratingProposal(false);
    }
  };

  const handleDeleteProposal = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (id.startsWith('P-')) return; // Don't delete mock data
    if (window.confirm('确定要删除这个提案吗？')) {
      try {
        await deleteDoc(doc(db, 'proposals', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `proposals/${id}`);
      }
    }
  };

  const handleGenerateImage = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ parts: [{ text: `High-end architectural interior visualization, editorial photography style, minimalist, luxury materials, ${aiPrompt}` }] }],
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: "512px"
          }
        }
      });
      
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          setGeneratedImage(imageUrl);
          break;
        }
      }
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!generatedImage || !auth.currentUser) return;
    setIsSavingImage(true);
    try {
      const newImage: AIImage = {
        imageUrl: generatedImage,
        prompt: aiPrompt,
        createdAt: new Date().toISOString(),
        uid: auth.currentUser.uid
      };
      await addDoc(collection(db, 'ai_images'), newImage);
      alert('已保存到 AI 图库！');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'ai_images');
    } finally {
      setIsSavingImage(false);
    }
  };

  const NavItem = ({ id, label, en }: { id: typeof activeTab, label: string, en: string }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className={`group flex flex-col items-start gap-1 py-6 border-b border-stone-100 w-full transition-all duration-500 ${activeTab === id ? 'opacity-100' : 'opacity-25 hover:opacity-50'}`}
    >
      <span className="text-[10px] tracking-[0.5em] uppercase font-mono text-stone-400 group-hover:text-stone-900 transition-colors">{en}</span>
      <span className="text-3xl font-serif italic">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row animate-reveal selection:bg-stone-200">
      {/* 侧边导航 */}
      <aside className="w-full md:w-80 h-auto md:h-screen sticky top-0 bg-[#faf9f6] border-r border-stone-100 p-10 flex flex-col justify-between">
        <div className="space-y-20">
          <div className="cursor-pointer group" onClick={onExit}>
            <h1 className="text-3xl font-serif tracking-tighter group-hover:italic transition-all">ARTISANE</h1>
            <p className="text-[8px] tracking-[0.6em] uppercase text-stone-400">Management Hub</p>
          </div>
          
          <nav className="flex flex-col">
            <NavItem id="proposals" label="提案管理" en="Proposals" />
            <NavItem id="portfolio" label="作品集" en="Portfolio" />
            <NavItem id="bookings" label="预约咨询" en="Bookings" />
            <NavItem id="agenda" label="创意日程" en="Agenda" />
            <NavItem id="system" label="系统管理" en="System" />
          </nav>
        </div>

        <button 
          onClick={onExit}
          className="mt-12 text-stone-400 hover:text-stone-900 transition-colors text-left flex flex-col gap-1 group"
        >
          <span className="text-[10px] tracking-widest uppercase opacity-50 group-hover:opacity-100">Close Hub</span>
          <span className="text-sm font-serif italic">退出管理中枢 ✕</span>
        </button>
      </aside>

      {/* 主展示区 */}
      <main className="flex-1 p-8 md:p-20 bg-white min-h-screen overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-24 md:mb-32">
          <div>
            <p className="text-[10px] tracking-[0.6em] uppercase text-stone-300 mb-4 font-mono">Current Workplace</p>
            <h2 className="text-6xl md:text-8xl font-serif italic text-stone-900 leading-none">
              {activeTab === 'proposals' && "提案追踪 / Proposals"}
              {activeTab === 'portfolio' && "实景作品 / Portfolio"}
              {activeTab === 'bookings' && "客户意向 / Bookings"}
              {activeTab === 'agenda' && "工作室日程 / Agenda"}
              {activeTab === 'system' && "系统管理 / System"}
            </h2>
          </div>
          <div className="text-right hidden md:block">
            <div className="text-5xl font-serif italic">May 21.</div>
            <div className="text-[10px] text-stone-300 uppercase tracking-[0.4em] mt-2">Design Hub Core</div>
          </div>
        </header>

        {/* 模块：提案管理 */}
        {activeTab === 'proposals' && (
          <div className="animate-reveal">
            <div className="mb-16 bg-stone-50 p-8 border border-stone-100 flex flex-col md:flex-row gap-8 items-start md:items-center">
               <div className="flex-1 w-full">
                 <h3 className="text-2xl font-serif italic mb-4">AI 智能全案生成 / AI Proposal Generation</h3>
                 <textarea 
                   className="w-full bg-white border border-stone-200 p-4 focus:outline-none focus:border-stone-400 font-garamond text-lg resize-none"
                   placeholder="例如：为一个三口之家设计一套侘寂风的公寓，强调自然光和原木材质..."
                   rows={2}
                   value={aiProposalPrompt}
                   onChange={(e) => setAiProposalPrompt(e.target.value)}
                 />
               </div>
               <div className="flex flex-col gap-4 w-full md:w-auto shrink-0">
                 <button 
                   onClick={handleGenerateAIProposal}
                   disabled={isGeneratingProposal || !aiProposalPrompt.trim()}
                   className="px-8 py-4 bg-stone-900 text-white text-[10px] tracking-[0.4em] uppercase hover:bg-black transition-colors disabled:opacity-50"
                 >
                   {isGeneratingProposal ? '正在构思全案...' : '✨ 一键生成提案'}
                 </button>
                 <button 
                   onClick={handleCreateProposal}
                   className="px-8 py-4 bg-white border border-stone-200 text-stone-900 text-[10px] tracking-[0.4em] uppercase hover:bg-stone-50 transition-colors"
                 >
                   + 创建空白提案
                 </button>
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
              {proposals.map((p) => (
                <div key={p.id} className="group flex flex-col cursor-pointer relative" onClick={() => onOpenProject(p)}>
                  <div className="aspect-[4/3] bg-stone-100 mb-8 overflow-hidden relative border border-stone-50 shadow-sm">
                    <img src={p.coverImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[1.5s] group-hover:scale-110" />
                    <div className="absolute top-6 right-6 bg-white/90 backdrop-blur-md px-4 py-1.5 text-[9px] tracking-[0.3em] uppercase font-mono shadow-sm">
                      {p.status}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] tracking-widest text-stone-300 uppercase font-mono">{p.id?.slice(0, 8)}</span>
                      <span className="text-[9px] uppercase tracking-widest text-stone-400">Edited {p.lastEdited}</span>
                    </div>
                    <h3 className="text-3xl font-serif italic group-hover:text-stone-500 transition-colors leading-tight">{p.projectName}</h3>
                    <p className="text-stone-400 font-garamond text-lg mt-2 italic">{p.clientName}</p>
                  </div>
                  {!p.id?.startsWith('P-') && (
                    <button 
                      onClick={(e) => handleDeleteProposal(e, p.id!)}
                      className="absolute top-6 left-6 bg-red-500/90 text-white backdrop-blur-md px-4 py-1.5 text-[9px] tracking-[0.3em] uppercase font-mono shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 模块：作品集 */}
        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-32 animate-reveal">
            {portfolio.map((item, idx) => (
              <div key={item.id} className={`group flex flex-col ${idx % 2 === 1 ? 'md:mt-40' : ''}`}>
                <div className="aspect-[3/4] overflow-hidden bg-stone-100 mb-12 shadow-2xl relative">
                  <img src={item.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[2.5s] group-hover:scale-105" />
                </div>
                <div className="flex justify-between items-end border-b border-stone-100 pb-8">
                   <div>
                      <h3 className="text-5xl font-serif mb-3 leading-none">{item.title}</h3>
                      <p className="text-stone-400 font-garamond italic text-2xl">{item.location}</p>
                   </div>
                   <span className="text-stone-200 font-serif text-8xl italic leading-none">{item.year}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 模块：预约管理 */}
        {activeTab === 'bookings' && (
          <div className="max-w-5xl space-y-8 animate-reveal">
            {bookings.map((b) => (
              <div key={b.id} className="group bg-[#faf9f6] p-12 flex flex-col md:flex-row justify-between items-start md:items-center hover:bg-stone-900 hover:text-white transition-all duration-700">
                 <div className="flex items-center gap-12">
                    <div className="text-center w-24">
                       <span className="text-[10px] font-mono uppercase tracking-[0.4em] opacity-40 block mb-3">{b.source}</span>
                       <div className={`w-2.5 h-2.5 rounded-full mx-auto ${b.status === 'pending' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                    </div>
                    <div className="h-16 w-px bg-stone-200 group-hover:bg-stone-800" />
                    <h4 className="text-4xl font-serif italic">{b.client}</h4>
                 </div>
                 <span className="text-2xl font-serif">{b.time}</span>
              </div>
            ))}
          </div>
        )}

        {/* 模块：个人日程 */}
        {activeTab === 'agenda' && (
          <div className="max-w-4xl bg-[#faf9f6] p-16 md:p-32 relative animate-reveal">
             <h3 className="text-6xl font-serif italic mb-24 text-stone-900">Creative Daily.</h3>
             <div className="space-y-24 relative">
                <div className="absolute left-0 top-0 w-px h-full bg-stone-200" />
                {agenda.map((ev) => (
                  <div key={ev.id} className="relative pl-16 group">
                    <div className="absolute left-[-5px] top-3 w-2.5 h-2.5 rounded-full bg-stone-900" />
                    <span className="text-xs font-mono tracking-[0.4em] text-stone-300 block mb-4">{ev.time}</span>
                    <h4 className="text-4xl font-serif group-hover:translate-x-4 transition-transform duration-700">{ev.title}</h4>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* 模块：系统管理 + AI 意向图生成 */}
        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 animate-reveal">
             <section className="space-y-12">
                <div className="p-16 bg-stone-50 border border-stone-100">
                   <p className="text-[10px] tracking-[0.5em] uppercase text-stone-300 mb-8 font-mono">Firm Identity</p>
                   <div className="text-6xl font-serif tracking-tighter mb-12">ARTISANE</div>
                   <div className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-stone-900" />
                      <div className="w-8 h-8 rounded-full bg-[#faf9f6] border border-stone-200" />
                      <div className="w-8 h-8 rounded-full bg-stone-400" />
                   </div>
                </div>

                <div className="p-16 bg-white border border-stone-100 shadow-sm">
                   <h3 className="text-3xl font-serif italic mb-8">AI 创意实验室 / Design Lab</h3>
                   <p className="text-stone-500 font-garamond mb-8 italic">输入您的设计灵感，Gemini 将为您生成高精度的意向图，用于 Moodboard 构思。</p>
                   <div className="space-y-4">
                      <textarea 
                        className="w-full bg-stone-50 border border-stone-100 p-4 focus:outline-none focus:ring-1 focus:ring-stone-400 font-garamond text-lg"
                        placeholder="例如：wabi-sabi style living room, cement walls, natural oak furniture, dramatic sunlight..."
                        rows={3}
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                      />
                      <button 
                        onClick={handleGenerateImage}
                        disabled={isGenerating || !aiPrompt}
                        className="w-full bg-stone-900 text-white py-4 text-[10px] tracking-[0.4em] uppercase hover:bg-black transition-all disabled:opacity-30"
                      >
                        {isGenerating ? '正在构思中...' : '生成意向图 / Generate Vision'}
                      </button>
                   </div>
                </div>
             </section>

             <section className="flex flex-col gap-8">
                <div className="bg-stone-900 text-white p-12 relative overflow-hidden group min-h-[400px] flex items-center justify-center">
                   {generatedImage ? (
                     <img src={generatedImage} className="absolute inset-0 w-full h-full object-cover animate-reveal" />
                   ) : (
                     <div className="text-center z-10 opacity-30">
                        <div className="text-9xl font-serif italic mb-4">AI</div>
                        <p className="text-[10px] tracking-[0.5em] uppercase">Visual results appear here</p>
                     </div>
                   )}
                   {generatedImage && (
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                        <button 
                          onClick={handleSaveToLibrary}
                          disabled={isSavingImage}
                          className="opacity-0 group-hover:opacity-100 bg-white text-black px-8 py-3 text-[10px] tracking-[0.4em] uppercase disabled:opacity-50"
                        >
                          {isSavingImage ? 'Saving...' : 'Add to Library'}
                        </button>
                     </div>
                   )}
                </div>
                
                {aiImages.length > 0 && (
                  <div className="bg-[#faf9f6] p-12 border border-stone-100">
                     <h4 className="text-2xl font-serif mb-6 italic">AI Library ({aiImages.length})</h4>
                     <div className="grid grid-cols-3 gap-4">
                       {aiImages.slice(0, 6).map(img => (
                         <div key={img.id} className="aspect-video bg-stone-200 overflow-hidden relative group">
                           <img src={img.imageUrl} className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                             <p className="text-white text-[8px] truncate">{img.prompt}</p>
                           </div>
                         </div>
                       ))}
                     </div>
                  </div>
                )}
                
                <div className="bg-[#faf9f6] p-12 border border-stone-100">
                   <h4 className="text-2xl font-serif mb-6 italic">Narrative Intelligence</h4>
                   <div className="flex justify-between border-b border-stone-200 pb-4 mb-4 items-center">
                      <span className="text-[10px] uppercase tracking-[0.4em] opacity-40 font-mono">Model</span>
                      <span className="font-mono text-xs">gemini-2.5-flash-image</span>
                   </div>
                   <p className="text-stone-400 font-garamond text-sm italic leading-relaxed">
                      已集成 Gemini 全案辅助系统。您的每一个设计灵感都将获得行业顶尖的视觉模拟支持。
                   </p>
                </div>
             </section>
          </div>
        )}
      </main>
    </div>
  );
};
