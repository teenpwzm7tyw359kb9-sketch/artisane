
import { GoogleGenAI, Type } from "@google/genai";
import { ProjectData, ProjectSlide, SlideType } from './types';

export class NarrativeService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async enhanceNarrative(text: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `请将以下建筑或室内设计描述转化为高级、具有诗意且专业的杂志风叙事，语言风格要像《安邸AD》或《卷宗Wallpaper*》，限制在80字以内： "${text}"`,
        config: {
          temperature: 0.8,
          topP: 0.9,
        }
      });
      
      return response.text?.trim() || text;
    } catch (error) {
      console.error("叙事增强失败:", error);
      return text;
    }
  }

  async generateFullProposal(prompt: string): Promise<Partial<ProjectData>> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: `作为顶尖室内设计总监，请根据以下客户需求，生成一份完整的高级室内设计提案（包含10-12个幻灯片章节）。
需求：${prompt}

请返回JSON格式，包含 clientName, projectName, 和 slides 数组。
slides 数组中每个对象必须包含：
- type: 幻灯片类型 (必须是 'hero', 'insight', 'manifesto', 'floorplan', 'storage', 'rendering', 'moodboard', 'technical', 'gallery', 'delivery', 'outro' 之一)
- title: 幻灯片标题
- content: 叙事文本（诗意、专业、杂志风）
- chapter: 章节编号（如 Chapter I）(可选)
- subtitle: 副标题 (可选)

针对特定 type，请提供以下额外数据：
- floorplan: 提供 area (面积字符串) 和 layout (户型字符串)
- storage: 提供 storageCategories 数组 [{ zone: '区域', volume: '容量', description: '描述' }]
- rendering: 提供 furnishingItems 数组 [{ category: '分类', name: '名称', brand: '品牌', material: '材质' }]
- moodboard: 提供 materialItems 数组 [{ name: '名称', type: '分类', origin: '产地', color: '颜色hex' }]
- gallery: 提供 galleryCategories 数组 [{ title: '空间名', description: '描述', images: [] }]
- delivery: 提供 deliveryPhases 数组 [{ phase: '阶段名', startWeek: 数字, durationWeeks: 数字, status: 'upcoming' }]

请确保内容详实、有设计深度。`,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const jsonStr = response.text?.trim();
      if (!jsonStr) throw new Error("No response from AI");
      
      const data = JSON.parse(jsonStr);
      
      // Ensure IDs are added to slides and sub-items
      if (data.slides && Array.isArray(data.slides)) {
        data.slides = data.slides.map((slide: any, i: number) => {
          const newSlide = {
            ...slide,
            id: `slide-ai-${Date.now()}-${i}`,
            storageCategories: slide.storageCategories?.map((c: any, j: number) => ({ ...c, id: `sc-${Date.now()}-${j}` })),
            furnishingItems: slide.furnishingItems?.map((c: any, j: number) => ({ ...c, id: `fi-${Date.now()}-${j}` })),
            materialItems: slide.materialItems?.map((c: any, j: number) => ({ ...c, id: `mi-${Date.now()}-${j}` })),
            galleryCategories: slide.galleryCategories?.map((c: any, j: number) => ({ ...c, id: `gc-${Date.now()}-${j}`, images: [] })),
            deliveryPhases: slide.deliveryPhases?.map((c: any, j: number) => ({ ...c, id: `dp-${Date.now()}-${j}` })),
          };

          // Add default images based on slide type if not present
          if (['hero', 'insight', 'manifesto', 'technical', 'rendering'].includes(newSlide.type) && !newSlide.image) {
            newSlide.image = "https://images.unsplash.com/photo-1600607687940-4e7a6a35d8d9?auto=format&fit=crop&q=80&w=2000";
          }
          if (newSlide.type === 'floorplan') {
            if (!newSlide.originalPlan) newSlide.originalPlan = "https://images.unsplash.com/photo-1502005097973-6a7082348e28?auto=format&fit=crop&q=80&w=1200";
            if (!newSlide.proposedPlan) newSlide.proposedPlan = "https://images.unsplash.com/photo-1502005229766-339cb3275f07?auto=format&fit=crop&q=80&w=1200";
          }
          if (newSlide.type === 'moodboard' && (!newSlide.images || newSlide.images.length === 0)) {
            newSlide.images = [
              "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
              "https://images.unsplash.com/photo-1616486341351-70252442423e?auto=format&fit=crop&q=80&w=800"
            ];
          }
          
          return newSlide;
        });
      }

      return data;
    } catch (error) {
      console.error("生成全案提案失败:", error);
      throw error;
    }
  }
}

export const narrativeService = new NarrativeService();