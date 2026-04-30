import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type TransformationType = 'aging' | 'professional';

export interface TransformationOptions {
  type: TransformationType;
  subStyle?: string;
}

export const TRANSFORM_PROMPTS: Record<TransformationType, (style?: string) => string> = {
  aging: (style) => {
    const years = style || "20";
    return `Transform this person's face to show exactly how they would look ${years} years into the future. 
    Maintain their identical facial structure and unique features while adding realistic age-related changes: 
    - Subtle wrinkles around eyes and forehead
    - Mature skin texture
    - Slight thinning or greying of hair as appropriate for ${years} years of aging
    The final image must be a highly realistic, photorealistic portrait. Keep the background and lighting similar to the original.`;
  },
  professional: (style) => {
    const context = style || "Corporate";
    return `Transform this photo into a premium, professional ${context} headshot for LinkedIn. 
    The person should:
    - Maintain their identical facial features and identity
    - Be wearing professional ${context === 'Corporate' ? 'business formal attire (suit and tie or blazer)' : 'business casual attire'}
    - Have a clean, neutral, and slightly out-of-focus professional office or studio background
    Apply professional studio lighting and high-end photography post-processing. The result should look like it was taken by a professional photographer.`;
  }
};

export async function transformImage(
  base64Data: string, 
  mimeType: string, 
  options: TransformationOptions
): Promise<string | null> {
  try {
    const prompt = TRANSFORM_PROMPTS[options.type](options.subStyle);
    
    // Remove data:image/...;base64, prefix if present
    const cleanBase64 = base64Data.split(',')[1] || base64Data;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    return null;
  } catch (error) {
    console.error("Error transforming image:", error);
    throw error;
  }
}
