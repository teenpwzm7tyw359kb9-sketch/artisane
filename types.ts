
export type SlideType = 
  | 'hero'        // 序幕：叙事主题
  | 'insight'     // 序幕：场域/生活哲学
  | 'manifesto'   // 核心：设计主张/哲学
  | 'floorplan'   // 分析：户型改造对比
  | 'storage'     // 规划：全屋收纳系统
  | 'rendering'   // 空间：沉浸式效果图（带热点）
  | 'moodboard'   // 物质：材质/选品
  | 'technical'   // 笃定：技术细节/交付
  | 'gallery'     // 全案：分区域图集展示
  | 'delivery'    // 交付：工程进度甘特图
  | 'outro';      // 结尾：寄语

export interface Hotspot {
  x: number;
  y: number;
  label: string;
  description: string;
}

export interface FurnishingItem {
  id: string;
  category: string;
  name: string;
  brand: string;
  material: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  type: string;
  origin: string;
  color: string;
}

export interface GalleryCategory {
  id: string;
  title: string;
  description: string;
  images: string[];
}

export interface StorageCategory {
  id: string;
  zone: string;
  volume: string;
  description: string;
  image?: string;
}

export interface DeliveryPhase {
  id: string;
  phase: string;
  startWeek: number;
  durationWeeks: number;
  status: 'completed' | 'current' | 'upcoming';
}

export interface ProjectSlide {
  id: string;
  type: SlideType;
  chapter?: string;
  title: string;
  subtitle?: string;
  content: string;
  image?: string;
  images?: string[];
  hotspots?: Hotspot[];
  furnishingItems?: FurnishingItem[];
  materialItems?: MaterialItem[];
  galleryCategories?: GalleryCategory[];
  storageCategories?: StorageCategory[];
  deliveryPhases?: DeliveryPhase[];
  originalPlan?: string;
  proposedPlan?: string;
  area?: string;
  layout?: string;
}

export interface ProjectData {
  id: string;
  clientName: string;
  projectName: string;
  status: 'draft' | 'presenting' | 'completed';
  coverImage: string;
  lastEdited: string;
  slides: ProjectSlide[];
}

// 门户管理新增类型
export interface PortfolioProject {
  id: string;
  title: string;
  location: string;
  year: string;
  image: string;
}

export interface Booking {
  id: string;
  client: string;
  source: 'Redbook' | 'WeChat' | 'Referral';
  time: string;
  status: 'pending' | 'confirmed';
}

export interface AgendaEvent {
  id: string;
  time: string;
  title: string;
  type: 'meeting' | 'site' | 'workshop';
}

export interface AIImage {
  id?: string;
  imageUrl: string;
  prompt: string;
  createdAt: string;
  uid: string;
}
