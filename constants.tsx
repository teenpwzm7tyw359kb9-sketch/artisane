
import { ProjectData, PortfolioProject, Booking, AgendaEvent } from './types';

export const INITIAL_PROJECT_DATA: ProjectData = {
  id: "P-2024-001",
  clientName: "曦园府邸 · 尊贵业主",
  projectName: "光影之境：都市隐逸美学",
  status: 'presenting',
  coverImage: "https://images.unsplash.com/photo-1600607687940-4e7a6a35d8d9?auto=format&fit=crop&q=80&w=2000",
  lastEdited: "2024-05-20",
  slides: [
    {
      id: "ch1-1",
      type: "hero",
      chapter: "Chapter 01",
      title: "光影之境",
      subtitle: "NARRATIVE THEME",
      content: "不是在建筑内生活，而是生活在光影的诗行里。本案旨在打造一个物理空间之外的精神避难所。",
      image: "https://images.unsplash.com/photo-1600607687940-4e7a6a35d8d9?auto=format&fit=crop&q=80&w=2000"
    },
    {
      id: "ch1-2",
      type: "insight",
      chapter: "The Origin",
      title: "溯源：场域与哲学",
      subtitle: "SITE SPIRIT & PHILOSOPHY",
      content: "基地位于城市高点，光线轨迹自东向西呈弧形展开。业主作为艺术收藏家，对于‘家’的期待是一座能够呼吸的私人美术馆。我们将设计焦点锁定在：如何消解墙的厚重，让光成为空间的主角。",
      image: "https://images.unsplash.com/photo-1518005020250-6e594835a768?auto=format&fit=crop&q=80&w=1500"
    },
    {
      id: "ch2-1",
      type: "manifesto",
      chapter: "Chapter 02",
      title: "核心：设计主张",
      subtitle: "DESIGN MANIFESTO",
      content: "我们主张‘减法美学’。这种减法不是简单的缺失，而是通过高超的收口工艺与动线布局，将琐碎的功能性隐藏在纯粹的几何体块之后。让生活回归到最本质的触觉与视觉感知中。",
      image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=1500"
    },
    {
      id: "ch2-plan",
      type: "floorplan",
      chapter: "Chapter 03",
      title: "理性分析：空间重构",
      subtitle: "RATIONAL RECONSTRUCTION",
      content: "通过打通北向封闭阳台与拆除非承重隔墙，我们将原始破碎的公共区域重构为流动的大横厅。洄游动线的引入消除了走廊的消极空间，使自然光得以在室内自由穿梭。",
      originalPlan: "https://images.unsplash.com/photo-1502005097973-6a7082348e28?auto=format&fit=crop&q=80&w=1200", 
      proposedPlan: "https://images.unsplash.com/photo-1502005229766-339cb3275f07?auto=format&fit=crop&q=80&w=1200", 
      area: "185",
      layout: "4"
    },
    {
      id: "ch-storage",
      type: "storage",
      chapter: "Optimization",
      title: "秩序：全屋收纳系统",
      subtitle: "STORAGE SYSTEM PLANNING",
      content: "收纳不应是空间的负担，而是生活的基石。",
      storageCategories: [
        {
          id: "st-1",
          zone: "玄关礼仪区",
          volume: "3.5m³",
          description: "一体化悬浮式玄关柜。",
          image: "https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=800"
        }
      ]
    },
    {
      id: "ch3-1",
      type: "rendering",
      chapter: "Chapter 04",
      title: "空间叙事：视觉剧场",
      subtitle: "EFFECT RENDERING INTERACTION",
      content: "进入主起居空间，巨大的挑高结构与下沉式设计强化了‘包裹感’。大横厅消解了室内外边界，将窗外的流云引入室内作为活的背景。",
      image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1800",
      hotspots: [
        { x: 25, y: 15, label: "微弧穹顶系统", description: "采用手工微水泥工艺，消解天花棱角，营造无影照明的自然漫射感。" },
        { x: 75, y: 55, label: "悬浮式功能体块", description: "将电视墙与收纳柜体整合为独立的几何体块，保持空间的通透流动。" }
      ],
      furnishingItems: [
        { id: "f1", category: "Seating", name: "Camaleonda Sofa", brand: "B&B Italia", material: "Ivory Velvet" }
      ]
    },
    {
      id: "ch-mood",
      type: "moodboard",
      chapter: "Texture",
      title: "材质物语：触感调色盘",
      subtitle: "MATERIAL TACTILITY",
      content: "石材的冷峻与木质的温润，在同一灰度下达成了微妙的平衡。",
      images: [
        "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
        "https://images.unsplash.com/photo-1616486341351-70252442423e?auto=format&fit=crop&q=80&w=800"
      ],
      materialItems: [
        { id: "m-1", name: "微水泥", type: "涂料", origin: "西班牙", color: "#b9b7b4" },
        { id: "m-2", name: "烟熏橡木", type: "木作", origin: "奥地利", color: "#5d4e41" }
      ]
    },
    {
      id: "ch3-gallery",
      type: "gallery",
      chapter: "Chapter 05",
      title: "全案空间：区域演绎",
      subtitle: "SPATIAL COLLECTION",
      content: "每一个独立的空间都拥有其独特的叙事语境。",
      galleryCategories: [
        {
          id: "cat-living",
          title: "社交主厅 / Living & Social",
          description: "光线作为空间的第二层皮肤。",
          images: [
            "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1600"
          ]
        }
      ]
    },
    {
      id: "ch-tech",
      type: "technical",
      chapter: "Precision",
      title: "精工：隐蔽美学",
      subtitle: "TECHNICAL DETAILS",
      content: "看不见的交付，才是对品质最大的敬畏。全屋工艺体系严格遵循欧标。",
      image: "https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?auto=format&fit=crop&q=80&w=1500"
    },
    {
      id: "ch-delivery",
      type: "delivery",
      chapter: "Timeline",
      title: "交付：时间之约",
      subtitle: "PROJECT MILESTONES",
      content: "预计总工期 24 周。我们将在 180 天后为您开启新生活。",
      deliveryPhases: [
        { id: "dp-1", phase: "土建与拆改", startWeek: 0, durationWeeks: 4, status: 'completed' },
        { id: "dp-2", phase: "隐蔽工程", startWeek: 4, durationWeeks: 6, status: 'current' }
      ]
    },
    {
      id: "outro-1",
      type: "outro",
      title: "家，是时间凝固的形状",
      content: "感谢您对 Artisane 的信任。每一个空间的雕琢，都是对生活品质的一次重塑。",
      subtitle: "CLOSING STATEMENT"
    }
  ]
};

export const MOCK_PROPOSALS: ProjectData[] = [
  INITIAL_PROJECT_DATA,
  { ...INITIAL_PROJECT_DATA, id: "P-2024-002", projectName: "极简律动：云栖别墅", clientName: "李先生", status: 'draft', lastEdited: '2024-05-18' },
  { ...INITIAL_PROJECT_DATA, id: "P-2024-003", projectName: "都会深处：外滩壹号", clientName: "张女士", status: 'completed', lastEdited: '2024-05-15' },
];

export const MOCK_PORTFOLIO: PortfolioProject[] = [
  { id: "PF-01", title: "静谧之邸", location: "上海 · 浦东", year: "2023", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800" },
  { id: "PF-02", title: "侘寂之源", location: "杭州 · 滨江", year: "2024", image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800" },
  { id: "PF-03", title: "都会绿洲", location: "深圳 · 南山", year: "2023", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800" }
];

export const MOCK_BOOKINGS: Booking[] = [
  { id: "B-1", client: "苏小姐", source: "Redbook", time: "明天 14:00", status: "pending" },
  { id: "B-2", client: "周先生", source: "WeChat", time: "周四 10:00", status: "confirmed" },
  { id: "B-3", client: "王总", source: "Referral", time: "周六 15:30", status: "pending" }
];

export const MOCK_AGENDA: AgendaEvent[] = [
  { id: "E-1", time: "09:30", title: "曦园府邸 · 现场勘测", type: "site" },
  { id: "E-2", time: "14:00", title: "王小姐 · 方案二稿评审", type: "meeting" },
  { id: "E-3", time: "16:30", title: "软装选样 · 意向展厅", type: "workshop" }
];
