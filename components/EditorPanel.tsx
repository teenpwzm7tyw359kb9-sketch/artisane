
import React, { useState, useEffect } from 'react';
import { ProjectData, SlideType, FurnishingItem, MaterialItem, StorageCategory, GalleryCategory, DeliveryPhase, Hotspot, ProjectSlide, AIImage } from '../types';
import { narrativeService } from '../geminiService';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';

interface EditorPanelProps {
  data: ProjectData;
  onChange: (newData: ProjectData) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({ data, onChange, isOpen, onClose }) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [aiImages, setAiImages] = useState<AIImage[]>([]);
  const [showAILibrary, setShowAILibrary] = useState<{ fieldName: string, index?: number, categoryIndex?: number } | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    const unsubAIImages = onSnapshot(query(collection(db, 'ai_images'), where('uid', '==', uid)), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AIImage));
      setAiImages(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'ai_images'));
    return () => unsubAIImages();
  }, []);

  const handleAddSlide = (type: SlideType) => {
    const newSlide: ProjectSlide = {
      id: `slide-${Date.now()}`,
      type,
      title: "新章节标题",
      content: "在此输入章节叙事文本...",
      ...(type === 'hero' ? { chapter: "Chapter X", subtitle: "NARRATIVE THEME" } : {}),
      ...(type === 'floorplan' ? { area: "0", layout: "0" } : {}),
      ...(type === 'storage' ? { storageCategories: [] } : {}),
      ...(type === 'rendering' ? { hotspots: [], furnishingItems: [] } : {}),
      ...(type === 'moodboard' ? { images: [], materialItems: [] } : {}),
      ...(type === 'gallery' ? { galleryCategories: [] } : {}),
      ...(type === 'delivery' ? { deliveryPhases: [] } : {})
    };
    const newSlides = [...data.slides];
    newSlides.splice(activeSlideIndex + 1, 0, newSlide);
    onChange({ ...data, slides: newSlides });
    setActiveSlideIndex(activeSlideIndex + 1);
    setShowAddMenu(false);
  };

  const handleDeleteSlide = () => {
    if (data.slides.length <= 1) return;
    const newSlides = data.slides.filter((_, i) => i !== activeSlideIndex);
    onChange({ ...data, slides: newSlides });
    setActiveSlideIndex(Math.max(0, activeSlideIndex - 1));
  };

  const handleMoveUp = () => {
    if (activeSlideIndex === 0) return;
    const newSlides = [...data.slides];
    [newSlides[activeSlideIndex - 1], newSlides[activeSlideIndex]] = [newSlides[activeSlideIndex], newSlides[activeSlideIndex - 1]];
    onChange({ ...data, slides: newSlides });
    setActiveSlideIndex(activeSlideIndex - 1);
  };

  const handleMoveDown = () => {
    if (activeSlideIndex === data.slides.length - 1) return;
    const newSlides = [...data.slides];
    [newSlides[activeSlideIndex + 1], newSlides[activeSlideIndex]] = [newSlides[activeSlideIndex], newSlides[activeSlideIndex + 1]];
    onChange({ ...data, slides: newSlides });
    setActiveSlideIndex(activeSlideIndex + 1);
  };

  const updateSlide = (field: string, value: any) => {
    const newSlides = [...data.slides];
    newSlides[activeSlideIndex] = { ...newSlides[activeSlideIndex], [field]: value };
    onChange({ ...data, slides: newSlides });
  };

  const updateGlobal = (field: string, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handleEnhance = async () => {
    setIsEnhancing(true);
    const currentText = data.slides[activeSlideIndex].content;
    const enhanced = await narrativeService.enhanceNarrative(currentText);
    updateSlide('content', enhanced);
    setIsEnhancing(false);
  };

  const handleImageSelect = (imageUrl: string, fieldName: string = 'image', index?: number, categoryIndex?: number) => {
    const currentSlide = data.slides[activeSlideIndex];
    
    if (currentSlide.type === 'moodboard' && fieldName === 'images') {
      const currentImages = [...(currentSlide.images || [])];
      if (typeof index === 'number') {
          currentImages[index] = imageUrl;
      } else {
          currentImages.push(imageUrl);
      }
      updateSlide('images', currentImages);
    } else if (currentSlide.type === 'gallery' && typeof categoryIndex === 'number') {
      const categories = [...(currentSlide.galleryCategories || [])];
      const currentCategory = { ...categories[categoryIndex] };
      const currentImages = [...currentCategory.images];
      if (typeof index === 'number') {
           currentImages[index] = imageUrl;
      } else {
           currentImages.push(imageUrl);
      }
      currentCategory.images = currentImages;
      categories[categoryIndex] = currentCategory;
      updateSlide('galleryCategories', categories);
    } else if (currentSlide.type === 'storage' && typeof index === 'number') {
      const categories = [...(currentSlide.storageCategories || [])];
      categories[index] = { ...categories[index], image: imageUrl };
      updateSlide('storageCategories', categories);
    } else {
      updateSlide(fieldName, imageUrl);
    }
    setShowAILibrary(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string = 'image', index?: number, categoryIndex?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      handleImageSelect(result, fieldName, index, categoryIndex);
    };
    reader.readAsDataURL(file);
  };

  // --- Collection Managers ---

  const handleUpdateCollectionItem = (collectionKey: string, index: number, field: string, value: any) => {
    const currentSlide = data.slides[activeSlideIndex];
    const collection = [...((currentSlide as any)[collectionKey] || [])];
    collection[index] = { ...collection[index], [field]: value };
    updateSlide(collectionKey, collection);
  };

  const handleRemoveCollectionItem = (collectionKey: string, index: number) => {
    const currentSlide = data.slides[activeSlideIndex];
    const collection = [...((currentSlide as any)[collectionKey] || [])];
    collection.splice(index, 1);
    updateSlide(collectionKey, collection);
  };

  // --- Specific Adders ---

  const addMaterialItem = () => {
    const items = [...(data.slides[activeSlideIndex].materialItems || [])];
    items.push({ id: `m-${Date.now()}`, name: "新材质", type: "分类", origin: "意大利", color: "#cccccc" });
    updateSlide('materialItems', items);
  };

  const addFurnishingItem = () => {
    const items = [...(data.slides[activeSlideIndex].furnishingItems || [])];
    items.push({ id: `f-${Date.now()}`, category: "家具分类", name: "单品名称", brand: "品牌", material: "材质" });
    updateSlide('furnishingItems', items);
  };

  const addStorageCategory = () => {
    const items = [...(data.slides[activeSlideIndex].storageCategories || [])];
    items.push({ id: `st-${Date.now()}`, zone: "新区域", volume: "0m³", description: "描述信息" });
    updateSlide('storageCategories', items);
  };

  const addGalleryCategory = () => {
    const items = [...(data.slides[activeSlideIndex].galleryCategories || [])];
    items.push({ id: `gc-${Date.now()}`, title: "新空间", description: "空间描述", images: [] });
    updateSlide('galleryCategories', items);
  };

  const addDeliveryPhase = () => {
    const items = [...(data.slides[activeSlideIndex].deliveryPhases || [])];
    const lastEnd = items.length > 0 ? items[items.length - 1].startWeek + items[items.length - 1].durationWeeks : 0;
    items.push({ id: `dp-${Date.now()}`, phase: "新阶段", startWeek: lastEnd, durationWeeks: 4, status: 'upcoming' });
    updateSlide('deliveryPhases', items);
  };

  const addHotspot = () => {
    const items = [...(data.slides[activeSlideIndex].hotspots || [])];
    items.push({ x: 50, y: 50, label: "新标注", description: "在此输入细节描述" });
    updateSlide('hotspots', items);
  };

  const renderImageUploader = (fieldName: string, label: string, currentImage?: string, index?: number, categoryIndex?: number) => (
    <div className="pt-4">
      <div className="flex justify-between items-center mb-3">
        <label className="block text-[10px] uppercase tracking-widest text-stone-400">{label}</label>
        <button 
          onClick={() => setShowAILibrary({ fieldName, index, categoryIndex })}
          className="text-[9px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200 uppercase tracking-widest text-stone-500"
        >
          从 AI 图库选择
        </button>
      </div>
      <div className="relative w-full aspect-video bg-stone-50 border border-stone-100 flex items-center justify-center overflow-hidden group hover:border-stone-400 transition-colors cursor-pointer rounded-sm">
         {currentImage ? (
           <div className="w-full h-full relative">
              <img src={currentImage} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] uppercase tracking-widest">更换图片</div>
           </div>
         ) : (
           <div className="flex flex-col items-center text-stone-300">
             <span className="text-4xl mb-2 font-thin">+</span>
             <span className="text-[10px] uppercase tracking-widest">点击上传</span>
           </div>
         )}
         <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" onChange={(e) => handleImageUpload(e, fieldName, index, categoryIndex)} />
      </div>
    </div>
  );

  if (!isOpen) return null;

  const currentSlide = data.slides[activeSlideIndex];

  return (
    <div className="fixed right-0 top-0 h-screen w-[450px] bg-white shadow-2xl z-[100] overflow-y-auto p-8 border-l border-stone-200">
      <div className="flex justify-between items-center mb-10 pb-4 border-b">
        <div>
           <h3 className="text-xl font-serif text-stone-900">方案全案编辑器</h3>
           <p className="text-[10px] text-stone-400 tracking-widest uppercase mt-1">Proposal Editor System</p>
        </div>
        <button onClick={onClose} className="text-stone-300 hover:text-black text-xl">✕</button>
      </div>

      <div className="space-y-8 pb-32">
        <div>
          <label className="block text-[10px] uppercase tracking-widest text-stone-400 mb-3">专属客户姓名</label>
          <input 
            type="text" 
            value={data.clientName}
            onChange={(e) => updateGlobal('clientName', e.target.value)}
            className="w-full bg-transparent border-b border-stone-100 py-2 focus:outline-none focus:border-black font-serif text-lg text-stone-800"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest text-stone-400 mb-4">章节叙事结构</label>
          <div className="grid grid-cols-4 gap-3">
            {data.slides.map((s, i) => (
              <button 
                key={s.id || i}
                onClick={() => setActiveSlideIndex(i)}
                className={`flex flex-col items-center p-3 rounded-sm transition-all border ${
                  activeSlideIndex === i ? 'bg-stone-900 border-stone-900 text-white shadow-lg' : 'bg-stone-50 border-stone-100 text-stone-400 hover:border-stone-200'
                }`}
              >
                <span className="text-[9px] mb-1 opacity-50 uppercase">{s.type.slice(0,6)}</span>
                <span className="text-xs font-mono">{i + 1}</span>
              </button>
            ))}
            <button 
              onClick={() => setShowAddMenu(!showAddMenu)} 
              className="flex flex-col items-center justify-center p-3 rounded-sm border border-dashed border-stone-300 text-stone-400 hover:border-stone-500 hover:text-stone-600 transition-all bg-stone-50"
            >
              <span className="text-xl font-thin leading-none">+</span>
            </button>
          </div>
          {showAddMenu && (
             <div className="mt-3 grid grid-cols-3 gap-2 p-4 bg-stone-50 border border-stone-100 rounded-sm animate-reveal">
                {(['hero', 'insight', 'manifesto', 'floorplan', 'storage', 'rendering', 'moodboard', 'technical', 'gallery', 'delivery', 'outro'] as SlideType[]).map(type => (
                   <button 
                     key={type} 
                     onClick={() => handleAddSlide(type)} 
                     className="text-[9px] uppercase tracking-widest py-2 px-1 bg-white border border-stone-100 hover:border-stone-900 hover:bg-stone-900 hover:text-white transition-colors text-center"
                   >
                     {type}
                   </button>
                ))}
             </div>
          )}
        </div>

        <div className="space-y-6 pt-6 border-t border-stone-50">
          <div className="flex justify-between items-center bg-stone-50 p-2 rounded-sm border border-stone-100 mb-6">
            <div className="flex gap-1">
              <button onClick={handleMoveUp} disabled={activeSlideIndex === 0} className="px-3 py-1 text-xs text-stone-500 hover:bg-white hover:text-black rounded disabled:opacity-30 transition-all">↑ 上移</button>
              <button onClick={handleMoveDown} disabled={activeSlideIndex === data.slides.length - 1} className="px-3 py-1 text-xs text-stone-500 hover:bg-white hover:text-black rounded disabled:opacity-30 transition-all">↓ 下移</button>
            </div>
            <button onClick={handleDeleteSlide} disabled={data.slides.length <= 1} className="px-3 py-1 text-[10px] uppercase tracking-widest text-red-400 hover:bg-red-50 hover:text-red-600 rounded disabled:opacity-30 transition-all">
              删除此页
            </button>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-stone-400 mb-2">幻灯片标题</label>
            <input 
              type="text" 
              value={currentSlide.title}
              onChange={(e) => updateSlide('title', e.target.value)}
              className="w-full bg-transparent border-b border-stone-100 py-2 focus:outline-none focus:border-black font-serif text-2xl text-stone-800"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-[10px] uppercase tracking-widest text-stone-400">章节叙事文本</label>
              <button 
                onClick={handleEnhance}
                disabled={isEnhancing}
                className="text-[9px] bg-stone-900 text-white px-3 py-1.5 rounded-full hover:bg-black disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {isEnhancing ? 'AI 润色中...' : '✨ AI 艺术润色'}
              </button>
            </div>
            <textarea 
              rows={4}
              value={currentSlide.content}
              onChange={(e) => updateSlide('content', e.target.value)}
              className="w-full border border-stone-100 p-4 bg-stone-50 rounded-sm focus:outline-none focus:ring-1 focus:ring-stone-400 font-garamond text-lg leading-relaxed text-stone-800"
            />
          </div>

          {/* --- Floor Plan Specific --- */}
          {currentSlide.type === 'floorplan' && (
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-stone-400 mb-2">原始户型图</label>
                <div className="relative aspect-[4/3] bg-stone-50 border border-dashed border-stone-200 rounded-sm overflow-hidden flex items-center justify-center">
                  {currentSlide.originalPlan ? <img src={currentSlide.originalPlan} className="w-full h-full object-cover" /> : <span className="text-stone-300 text-2xl">+</span>}
                  <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'originalPlan')} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-stone-400 mb-2">改造户型图</label>
                <div className="relative aspect-[4/3] bg-stone-50 border border-dashed border-stone-200 rounded-sm overflow-hidden flex items-center justify-center">
                  {currentSlide.proposedPlan ? <img src={currentSlide.proposedPlan} className="w-full h-full object-cover" /> : <span className="text-stone-300 text-2xl">+</span>}
                  <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'proposedPlan')} />
                </div>
              </div>
            </div>
          )}

          {/* --- Storage Specific --- */}
          {currentSlide.type === 'storage' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-widest text-stone-400">收纳分区管理</label>
                <button onClick={addStorageCategory} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增分区</button>
              </div>
              {currentSlide.storageCategories?.map((cat, idx) => (
                <div key={cat.id} className="bg-stone-50 p-4 rounded border border-stone-100 relative group">
                  <button onClick={() => handleRemoveCollectionItem('storageCategories', idx)} className="absolute top-2 right-2 text-stone-300 hover:text-red-500">✕</button>
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-stone-100 border border-stone-200 rounded relative overflow-hidden flex-shrink-0">
                      {cat.image ? <img src={cat.image} className="w-full h-full object-cover" /> : <span className="m-auto text-stone-300">+</span>}
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'storage', idx)} />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex gap-2">
                        <input className="w-2/3 bg-transparent border-b border-stone-200 text-sm font-serif focus:outline-none" value={cat.zone} onChange={(e) => handleUpdateCollectionItem('storageCategories', idx, 'zone', e.target.value)} placeholder="分区名称" />
                        <input className="w-1/3 bg-transparent border-b border-stone-200 text-xs font-mono focus:outline-none" value={cat.volume} onChange={(e) => handleUpdateCollectionItem('storageCategories', idx, 'volume', e.target.value)} placeholder="容量" />
                      </div>
                      <textarea className="w-full bg-transparent text-xs text-stone-500 focus:outline-none" rows={2} value={cat.description} onChange={(e) => handleUpdateCollectionItem('storageCategories', idx, 'description', e.target.value)} placeholder="描述..." />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* --- Rendering / Hotspots --- */}
          {currentSlide.type === 'rendering' && (
            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-widest text-stone-400">交互热点 (Hotspots)</label>
                  <button onClick={addHotspot} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增热点</button>
                </div>
                {currentSlide.hotspots?.map((hs, idx) => (
                  <div key={idx} className="bg-stone-50 p-4 rounded border border-stone-100 relative space-y-3">
                    <button onClick={() => handleRemoveCollectionItem('hotspots', idx)} className="absolute top-2 right-2 text-stone-300 hover:text-red-500">✕</button>
                    <div className="grid grid-cols-2 gap-2">
                      <div><span className="text-[9px] text-stone-400 uppercase">X (%)</span><input type="number" className="w-full bg-transparent border-b border-stone-200 text-xs" value={hs.x} onChange={(e) => handleUpdateCollectionItem('hotspots', idx, 'x', Number(e.target.value))} /></div>
                      <div><span className="text-[9px] text-stone-400 uppercase">Y (%)</span><input type="number" className="w-full bg-transparent border-b border-stone-200 text-xs" value={hs.y} onChange={(e) => handleUpdateCollectionItem('hotspots', idx, 'y', Number(e.target.value))} /></div>
                    </div>
                    <input className="w-full bg-transparent border-b border-stone-200 text-sm font-serif" value={hs.label} onChange={(e) => handleUpdateCollectionItem('hotspots', idx, 'label', e.target.value)} placeholder="热点标签" />
                    <textarea className="w-full bg-transparent text-xs text-stone-500" value={hs.description} onChange={(e) => handleUpdateCollectionItem('hotspots', idx, 'description', e.target.value)} placeholder="热点描述..." />
                  </div>
                ))}
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-widest text-stone-400">软装清单</label>
                  <button onClick={addFurnishingItem} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增项</button>
                </div>
                {currentSlide.furnishingItems?.map((item, idx) => (
                  <div key={item.id} className="bg-stone-50 p-4 rounded border border-stone-100 relative">
                    <button onClick={() => handleRemoveCollectionItem('furnishingItems', idx)} className="absolute top-2 right-2 text-stone-300 hover:text-red-500">✕</button>
                    <div className="grid grid-cols-2 gap-3 mb-2">
                        <input className="bg-transparent border-b border-stone-200 text-xs font-mono uppercase focus:outline-none" value={item.category} onChange={(e) => handleUpdateCollectionItem('furnishingItems', idx, 'category', e.target.value)} placeholder="分类" />
                        <input className="bg-transparent border-b border-stone-200 text-xs font-mono uppercase focus:outline-none" value={item.brand} onChange={(e) => handleUpdateCollectionItem('furnishingItems', idx, 'brand', e.target.value)} placeholder="品牌" />
                    </div>
                    <input className="w-full bg-transparent border-b border-stone-200 font-serif mb-2 text-sm" value={item.name} onChange={(e) => handleUpdateCollectionItem('furnishingItems', idx, 'name', e.target.value)} placeholder="名称" />
                    <input className="w-full bg-transparent text-[10px] tracking-widest text-stone-500" value={item.material} onChange={(e) => handleUpdateCollectionItem('furnishingItems', idx, 'material', e.target.value)} placeholder="材质细节" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* --- Gallery Specific --- */}
          {currentSlide.type === 'gallery' && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-widest text-stone-400">空间图集分类</label>
                <button onClick={addGalleryCategory} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增空间</button>
              </div>
              {currentSlide.galleryCategories?.map((gc, catIdx) => (
                <div key={gc.id} className="bg-stone-50 p-6 rounded border border-stone-100 relative space-y-4">
                  <button onClick={() => handleRemoveCollectionItem('galleryCategories', catIdx)} className="absolute top-4 right-4 text-stone-300 hover:text-red-500">✕</button>
                  <input className="w-full bg-transparent border-b border-stone-200 text-lg font-serif focus:outline-none" value={gc.title} onChange={(e) => handleUpdateCollectionItem('galleryCategories', catIdx, 'title', e.target.value)} placeholder="空间名称" />
                  <textarea className="w-full bg-transparent text-xs text-stone-500 focus:outline-none" rows={2} value={gc.description} onChange={(e) => handleUpdateCollectionItem('galleryCategories', catIdx, 'description', e.target.value)} placeholder="空间物语..." />
                  
                  <div className="grid grid-cols-3 gap-2">
                    {gc.images.map((img, imgIdx) => (
                      <div key={imgIdx} className="relative aspect-square bg-stone-100 border rounded overflow-hidden group">
                        <img src={img} className="w-full h-full object-cover" />
                        <button onClick={() => {
                          const newImgs = [...gc.images];
                          newImgs.splice(imgIdx, 1);
                          handleUpdateCollectionItem('galleryCategories', catIdx, 'images', newImgs);
                        }} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-white/80 p-0.5 rounded-full text-red-500 text-[10px]">✕</button>
                      </div>
                    ))}
                    <div className="relative aspect-square bg-stone-100 border border-dashed border-stone-300 rounded flex items-center justify-center text-stone-400">
                      <span className="text-xl">+</span>
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'gallery', undefined, catIdx)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* --- Moodboard Specific --- */}
          {currentSlide.type === 'moodboard' && (
            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-widest text-stone-400">材质详情与色块</label>
                  <button onClick={addMaterialItem} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增材质</button>
                </div>
                {currentSlide.materialItems?.map((m, idx) => (
                  <div key={m.id} className="bg-stone-50 p-4 rounded border border-stone-100 relative">
                    <button onClick={() => handleRemoveCollectionItem('materialItems', idx)} className="absolute top-2 right-2 text-stone-300 hover:text-red-500">✕</button>
                    <div className="flex gap-4 mb-4">
                      <div className="flex flex-col gap-1">
                         <span className="text-[9px] uppercase tracking-widest text-stone-400">颜色</span>
                         <input type="color" value={m.color} onChange={(e) => handleUpdateCollectionItem('materialItems', idx, 'color', e.target.value)} className="w-10 h-10 border-0 p-0 bg-transparent cursor-pointer" />
                      </div>
                      <div className="flex-1">
                         <span className="text-[9px] uppercase tracking-widest text-stone-400">名称</span>
                         <input type="text" value={m.name} onChange={(e) => handleUpdateCollectionItem('materialItems', idx, 'name', e.target.value)} className="w-full bg-transparent border-b border-stone-200 font-serif focus:outline-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><span className="text-[9px] uppercase text-stone-400">分类</span><input className="w-full bg-transparent border-b border-stone-200 text-xs" value={m.type} onChange={(e) => handleUpdateCollectionItem('materialItems', idx, 'type', e.target.value)} /></div>
                      <div><span className="text-[9px] uppercase text-stone-400">产地</span><input className="w-full bg-transparent border-b border-stone-200 text-xs" value={m.origin} onChange={(e) => handleUpdateCollectionItem('materialItems', idx, 'origin', e.target.value)} /></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <label className="block text-[10px] uppercase tracking-widest text-stone-400">物料大片集</label>
                <div className="grid grid-cols-2 gap-2">
                  {currentSlide.images?.map((img, idx) => (
                    <div key={idx} className="relative aspect-square bg-stone-50 border border-stone-100 flex items-center justify-center overflow-hidden group">
                      <img src={img} className="w-full h-full object-cover" />
                      <button onClick={() => {
                        const newImgs = [...(currentSlide.images || [])];
                        newImgs.splice(idx, 1);
                        updateSlide('images', newImgs);
                      }} className="absolute top-1 right-1 bg-white/80 p-1 rounded-full opacity-0 group-hover:opacity-100 text-red-500 transition-opacity">✕</button>
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'images', idx)} />
                    </div>
                  ))}
                  <div className="relative aspect-square bg-stone-50 border border-dashed border-stone-200 flex flex-col items-center justify-center text-stone-300">
                    <span className="text-2xl font-thin">+</span>
                    <span className="text-[9px] uppercase tracking-widest">添加图片</span>
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'images')} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- Delivery Specific --- */}
          {currentSlide.type === 'delivery' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase tracking-widest text-stone-400">施工交付阶段</label>
                <button onClick={addDeliveryPhase} className="text-[10px] bg-stone-100 px-3 py-1 rounded hover:bg-stone-200">+ 新增阶段</button>
              </div>
              {currentSlide.deliveryPhases?.map((phase, idx) => (
                <div key={phase.id} className="bg-stone-50 p-4 rounded border border-stone-100 relative space-y-3">
                  <button onClick={() => handleRemoveCollectionItem('deliveryPhases', idx)} className="absolute top-2 right-2 text-stone-300 hover:text-red-500">✕</button>
                  <input className="w-full bg-transparent border-b border-stone-200 text-sm font-serif" value={phase.phase} onChange={(e) => handleUpdateCollectionItem('deliveryPhases', idx, 'phase', e.target.value)} placeholder="阶段名称" />
                  <div className="grid grid-cols-2 gap-4">
                    <div><span className="text-[9px] text-stone-400 uppercase">开始周</span><input type="number" className="w-full bg-transparent border-b border-stone-200 text-xs" value={phase.startWeek} onChange={(e) => handleUpdateCollectionItem('deliveryPhases', idx, 'startWeek', Number(e.target.value))} /></div>
                    <div><span className="text-[9px] text-stone-400 uppercase">时长 (周)</span><input type="number" className="w-full bg-transparent border-b border-stone-200 text-xs" value={phase.durationWeeks} onChange={(e) => handleUpdateCollectionItem('deliveryPhases', idx, 'durationWeeks', Number(e.target.value))} /></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* --- General Media (for single image slides) --- */}
          {['hero', 'insight', 'manifesto', 'technical', 'rendering'].includes(currentSlide.type) && (
            renderImageUploader('image', '主视觉背景图', currentSlide.image)
          )}
        </div>
      </div>

      {showAILibrary && (
        <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-8 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-stone-100">
              <h3 className="text-2xl font-serif italic">AI 图库 / AI Library</h3>
              <button onClick={() => setShowAILibrary(null)} className="text-stone-400 hover:text-black">✕</button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 bg-[#faf9f6]">
              {aiImages.length === 0 ? (
                <div className="text-center py-20 text-stone-400 font-serif italic">
                  暂无 AI 生成的意向图。请在 Studio Portal 的 System 标签页中生成。
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {aiImages.map(img => (
                    <div 
                      key={img.id} 
                      className="aspect-video bg-stone-200 relative group cursor-pointer border-2 border-transparent hover:border-stone-900 transition-all"
                      onClick={() => handleImageSelect(img.imageUrl, showAILibrary.fieldName, showAILibrary.index, showAILibrary.categoryIndex)}
                    >
                      <img src={img.imageUrl} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center">
                        <p className="text-white text-[10px] line-clamp-3 mb-4">{img.prompt}</p>
                        <span className="bg-white text-black px-4 py-2 text-[9px] uppercase tracking-widest">选择此图</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="sticky bottom-0 bg-white pt-8 pb-4">
        <button 
          className="w-full bg-stone-900 text-white py-4 font-serif tracking-widest uppercase hover:bg-black transition-all shadow-xl" 
          onClick={onClose}
        >
          保存并预览
        </button>
      </div>
    </div>
  );
};
