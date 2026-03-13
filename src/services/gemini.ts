import { GoogleGenAI, Type } from '@google/genai';
import { FrameConfig } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const generateImage = async (prompt: string, aspectRatio: string, imageBase64?: string, mimeType?: string) => {
  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64 && mimeType) {
    parts.unshift({
      inlineData: {
        data: imageBase64,
        mimeType: mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const generateFrameConfig = async (prompt: string): Promise<FrameConfig> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on the theme "${prompt}", design an SVG avatar frame configuration.
      Choose the most appropriate pendant type, ring style, animation, and a 3-color gradient palette (hex codes).
      Pendant types: bunny (cute/pastel), cat (anime/lo-fi), crown (royal/elegant), star (magic/cyberpunk), leaf (nature/ink), cybereye (cyberpunk/tech), diamond (minimalist/luxury).
      Ring types: solid-glow (standard), dashed-spin (tech/cyberpunk), double-ring (elegant), particles (magical).
      Animations: spin-slow, spin-reverse, pulse.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pendantType: { type: Type.STRING },
            ringType: { type: Type.STRING },
            colors: { type: Type.ARRAY, items: { type: Type.STRING } },
            animation: { type: Type.STRING }
          },
          required: ["pendantType", "ringType", "colors", "animation"]
        }
      }
    });
    
    const text = response.text;
    if (text) {
      return JSON.parse(text) as FrameConfig;
    }
  } catch (e) {
    console.error("Failed to generate frame config, using fallback", e);
  }
  
  return {
    pendantType: 'star',
    ringType: 'solid-glow',
    colors: ['#a8a2ff', '#c084fc', '#ffbdf0'],
    animation: 'spin-slow'
  };
};
