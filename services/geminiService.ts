import { GoogleGenAI, Modality } from "@google/genai";
import { AspectRatio } from '../types';

if (!process.env.API_KEY) {
  // In a real app, you'd want to handle this more gracefully.
  // Perhaps showing a message to the user in the UI.
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateImage = async (prompt: string, aspectRatio: AspectRatio['value']): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        }
        throw new Error("No image generated.");
    } catch (error) {
        console.error("Error generating image:", error);
        throw error;
    }
};

export const editImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("No edited image returned.");
    } catch (error) {
        console.error("Error editing image:", error);
        throw error;
    }
};

export const analyzeImage = async (base64ImageData: string, mimeType: string, prompt: string, thinking = false): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                mimeType,
                data: base64ImageData,
            },
        };
        const textPart = {
            text: prompt,
        };

        const model = thinking ? 'gemini-2.5-pro' : 'gemini-2.5-flash';
        const config = thinking ? { thinkingConfig: { thinkingBudget: 32768 } } : {};

        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
            config: config,
        });

        return response.text;
    } catch (error) {
        console.error("Error analyzing image:", error);
        throw error;
    }
};

export const generateDescriptivePrompt = async (basePrompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: `Based on the following keywords and description, create a highly detailed and evocative prompt for an AI image generator. Expand on the ideas, describe the atmosphere, lighting, materials, and composition in a rich, artistic style. Do not include any preamble, just the prompt itself. Base prompt: "${basePrompt}"`,
            config: {
                thinkingConfig: { thinkingBudget: 32768 },
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating descriptive prompt:", error);
        throw error;
    }
};


export const removeBackground = async (
    fullSceneBase64: string,
    fullSceneMimeType: string,
    croppedObjectBase64: string,
    croppedObjectMimeType: string
): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: fullSceneBase64,
                            mimeType: fullSceneMimeType,
                        },
                    },
                    {
                        inlineData: {
                            data: croppedObjectBase64,
                            mimeType: croppedObjectMimeType,
                        },
                    },
                    {
                        text: "You are given two images: a full scene and a cropped object from that scene. Your task is to segment the object from the cropped image and place it on a transparent background. Analyze the lighting in the full scene to generate a subtle, realistic drop shadow for the object. The final output should be only the segmented object with its shadow, surrounded by a 4-pixel transparent bleed area for clean compositing.",
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("No object image returned after background removal.");
    } catch (error) {
        console.error("Error removing background:", error);
        throw error;
    }
};

export const segmentAllObjects = async (base64ImageData: string, mimeType: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: "Act as a precise object segmentation tool for a game engine. Analyze the provided image and segment every distinct foreground object with clean, sharp outlines. For each object, return it as a separate image part on a transparent background. Do not return the background itself. Prioritize accuracy for clean extraction.",
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imageUrls: string[] = [];
        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    imageUrls.push(`data:image/png;base64,${base64ImageBytes}`);
                }
            }
        }
        
        if (imageUrls.length === 0) {
             throw new Error("No objects were segmented by the model.");
        }

        return imageUrls;
    } catch (error) {
        console.error("Error segmenting all objects:", error);
        throw error;
    }
};

export const separateLayers = async (base64ImageData: string, mimeType: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: mimeType,
                        },
                    },
                    {
                        text: "Separate this image into its main visual layers for a parallax effect in a video game. Return each layer (background, midground, foreground) as a separate image part with a transparent background where appropriate.",
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const imageUrls: string[] = [];
        if (response.candidates && response.candidates.length > 0) {
            for (const part of response.candidates[0].content.parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    imageUrls.push(`data:image/png;base64,${base64ImageBytes}`);
                }
            }
        }
        
        if (imageUrls.length === 0) {
             throw new Error("No layers were separated by the model.");
        }

        return imageUrls;
    } catch (error) {
        console.error("Error separating layers:", error);
        throw error;
    }
};


export const extractPaletteFromImage = async (base64ImageData: string, mimeType: string, colorCount: number): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                mimeType,
                data: base64ImageData,
            },
        };
        const textPart = {
            text: `Analyze this image and describe its color palette in a short, descriptive phrase suitable for an AI art prompt. The palette should be based on the ${colorCount} most prominent colors. For example: "A palette of warm autumn tones like burnt orange, deep red, and golden yellow." or "A cyberpunk palette of neon pink, electric blue, and dark purple."`,
        };
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        return response.text;
    } catch (error) {
        console.error("Error extracting palette:", error);
        throw error;
    }
};