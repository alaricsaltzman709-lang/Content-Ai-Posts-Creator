
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { BrandIdentity, OutputFormat, BrandID, AssetType } from '../types';

export class ArtDirectorService {
  private ai: GoogleGenAI;

  constructor() {
    // Initializing with the mandatory apiKey from environment variables
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
  }

  /**
   * Helper to wrap promises with AbortSignal support
   */
  private async wrap<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    
    return new Promise((resolve, reject) => {
      const abortHandler = () => reject(new DOMException('Aborted', 'AbortError'));
      signal?.addEventListener('abort', abortHandler);
      
      promise
        .then(resolve)
        .catch(reject)
        .finally(() => {
          signal?.removeEventListener('abort', abortHandler);
        });
    });
  }

  async parseBrief(briefText: string, signal?: AbortSignal): Promise<{subject: string, negativePrompt: string}[]> {
    // Using gemini-3-flash-preview for basic extraction tasks
    const promise = this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract up to 6 distinct visual concepts from this art direction brief. 
      For each concept, identify:
      1. A concise subject description for an AI image generator.
      2. Any specific exclusions or negative constraints mentioned.
      
      Brief:
      ${briefText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              negativePrompt: { type: Type.STRING }
            },
            required: ["subject", "negativePrompt"]
          }
        }
      }
    });

    const response = await this.wrap<GenerateContentResponse>(promise, signal);

    try {
      const text = response.text || "[]";
      return JSON.parse(text);
    } catch (e) {
      console.error("Failed to parse brief JSON", e);
      return [];
    }
  }

  async refinePrompt(
    brand: BrandIdentity, 
    format: OutputFormat, 
    type: AssetType,
    subject: string, 
    negativePrompt: string = '',
    globalNegative: string = '',
    referenceImageBase64?: string,
    signal?: AbortSignal
  ): Promise<string> {
    const aspectRatio = (format === OutputFormat.IG_POST || format === OutputFormat.LINKEDIN_POST) ? "3:4" : "9:16";
    
    const isBWBrand = [BrandID.INSURANCE_BOSS, BrandID.LIFE_INSURANCE_BOSS].includes(brand.id);
    const bwInstruction = isBWBrand ? "The resulting image MUST be strictly black and white monochrome photography. No colors except potentially the Boss Gold (#FFC107) as a very subtle accent if appropriate." : "";

    const structureInstruction = brand.id === BrandID.QUICK_COVERAGE 
      ? "MANDATORY AESTHETIC: Generate a premium, high-key lifestyle photograph. The scene must be set in a modern, airy home interior (like a kitchen or living room) with bright natural light from large windows. The subjects should be diverse, authentic, and smiling. IMPORTANT: Include a subtle teal or cyan gradient overlay at the very top of the frame, fading into the photograph. The style should be clean, professional, and optimistic. STRICTLY PROHIBITED: Do not include any holograms, charts, graphs, floating cards, text, icons, or data visualizations. Focus on pure, high-quality photography."
      : "";

    const typeContext = `Focus on the subject: "${subject}". The visual elements should be integrated naturally into the scene.`;

    const combinedNegative = [negativePrompt, globalNegative, (brand.id === BrandID.QUICK_COVERAGE ? "hologram, chart, graph, diagram, text, icons, overlays, statistics, data visualization, glowing elements" : "")].filter(Boolean).join(', ');
    const negativeInstruction = combinedNegative ? `Ensure the generated image does NOT contain the following: ${combinedNegative}.` : "";

    const referenceInstruction = referenceImageBase64 
      ? `I have provided a REFERENCE IMAGE. Analyze its lighting, composition, texture, and structural layout. Generate a prompt for a NEW image that matches this exact visual structure and "feel", but replaces the content with the subject: "${subject}". Maintain the same perspective and art style.` 
      : "";

    const systemPrompt = `You are a Brand Asset Art Director for ${brand.name}. 
    STRICTLY adhere to:
    Aesthetic: ${brand.aesthetic}
    Visual Elements: ${brand.visualElements.join(', ')}
    Colors (Hex): ${brand.colors.map(c => `${c.name} (${c.hex})`).join(', ')}
    
    ${structureInstruction}
    ${typeContext}
    ${bwInstruction}
    ${negativeInstruction}
    ${referenceInstruction}
    
    Final Prompt Requirements:
    - Include specific hex codes from the brand palette for lighting and accents.
    - Mention artistic style (e.g. Noir, Premium Lifestyle Photography, Macro, High-Key).
    - Append: --aspect_ratio ${aspectRatio} at the very end.
    - Output ONLY the polished prompt string.`;

    let contents;
    
    if (referenceImageBase64) {
      contents = {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: referenceImageBase64.split(',')[1] || referenceImageBase64
            }
          },
          {
            text: `Subject: ${subject}\nIndividual Negative: ${negativePrompt}\nGlobal Negative: ${globalNegative}`
          }
        ]
      };
    } else {
      contents = {
        parts: [{ text: `Subject: ${subject}\nConstraints: ${combinedNegative}` }]
      };
    }

    const promise = this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 4096 }
      },
    });

    const response = await this.wrap<GenerateContentResponse>(promise, signal);
    return response.text || "";
  }

  async generateAsset(polishedPrompt: string, format: OutputFormat, signal?: AbortSignal, type: AssetType = AssetType.POST): Promise<string> {
    const aspectRatio = (format === OutputFormat.IG_POST || format === OutputFormat.LINKEDIN_POST) ? "3:4" : "9:16";

    if (type === AssetType.VIDEO) {
      return this.generateVideo(polishedPrompt, format, signal);
    }

    const promise = this.ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: polishedPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      },
    });

    const response = await this.wrap<GenerateContentResponse>(promise, signal);

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content?.parts;
      if (parts) {
        const part = parts.find(p => p.inlineData);
        if (part?.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          return `data:image/png;base64,${base64ImageBytes}`;
        }
      }
    }
    
    throw new Error("No image data returned from the model.");
  }

  async generateVideo(prompt: string, format: OutputFormat, signal?: AbortSignal): Promise<string> {
    const aspectRatio = (format === OutputFormat.IG_POST || format === OutputFormat.LINKEDIN_POST) ? "16:9" : "9:16";
    
    // Veo models require a fresh instance to ensure the latest API key is used
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
    
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio as any
      }
    });

    const downloadLink = await this.pollVideoOperation(operation, signal);
    
    // Extend to 12s
    let extension1 = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: 'continue the scene naturally',
      video: operation.response?.generatedVideos?.[0]?.video,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio as any
      }
    });
    await this.pollVideoOperation(extension1, signal);

    // Extend to 19s
    let extension2 = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: 'continue the scene naturally to a conclusion',
      video: extension1.response?.generatedVideos?.[0]?.video,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: aspectRatio as any
      }
    });
    const finalLink = await this.pollVideoOperation(extension2, signal);

    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    const response = await fetch(finalLink, {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey || '',
      },
    });

    if (!response.ok) throw new Error(`Failed to download video: ${response.statusText}`);
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  }

  private async pollVideoOperation(operation: any, signal?: AbortSignal): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
    let currentOp = operation;
    while (!currentOp.done) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      await new Promise(resolve => setTimeout(resolve, 5000));
      currentOp = await ai.operations.getVideosOperation({ operation: currentOp });
    }
    const uri = currentOp.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) throw new Error("Video generation failed: No URI returned.");
    return uri;
  }
}

export const artDirector = new ArtDirectorService();
