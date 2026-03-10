
import { GoogleGenAI, Type } from "@google/genai";

// Initialize AI client using the direct environment variable access as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to analyze document metadata and content
export const analyzeDocumentAI = async (fileName: string, fileType: string, contentSnippet: string = "") => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
      Analyze this file based on its name and type (and content snippet if provided).
      File Name: ${fileName}
      File Type: ${fileType}
      Content Snippet: ${contentSnippet.substring(0, 500)}...
      
      Provide a response in JSON format with the following fields:
      - summary: A brief 1-sentence description of what this document likely contains.
      - tags: An array of 3-5 relevant keywords.
      - classification: One category (e.g., "Financial", "Legal", "Personal", "Academic", "Technical").
    `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            classification: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    throw new Error("Empty response");

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      summary: "AI analysis failed.",
      tags: ["Error"],
      classification: "Unknown"
    };
  }
};

export const chatWithSystem = async (query: string, context: string) => {
   try {
     const response = await ai.models.generateContent({
       model: 'gemini-3-flash-preview',
       contents: `System Context: You are an assistant for a Document Management System. 
       Here is some context about the current file listing: ${context}.
       
       User Query: ${query}
       
       Answer briefly and professionally.`
     });
     return response.text || "I couldn't process that request.";
   } catch (e) {
     return "Sorry, I encountered an error communicating with the AI.";
   }
};

export const generateSystemReport = async (stats: any) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
      As a Senior Systems Auditor, generate a professional workspace health report based on these statistics:
      ${JSON.stringify(stats, null, 2)}
      
      The report should be in JSON format with:
      - title: A professional report title.
      - executiveSummary: 2-3 sentences overview.
      - keyFindings: An array of objects with { category: string, finding: string, severity: "low"|"medium"|"high" }.
      - securityInsights: A paragraph about access patterns and encryption status.
      - recommendations: 3 actionable steps to improve the workspace.
    `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            executiveSummary: { type: Type.STRING },
            keyFindings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  finding: { type: Type.STRING },
                  severity: { type: Type.STRING }
                }
              }
            },
            securityInsights: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Report Generation Failed:", error);
    return null;
  }
};

// New Multi-modal Analysis (OCR + Barcode)
export const analyzeImageAI = async (base64Data: string, mimeType: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data.split(',')[1] || base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `
              Analyze this image for two things:
              1. OCR: Extract all legible text from the document.
              2. Barcode/QR Code: Detect and decode any barcodes or QR codes present.
              
              Provide the output in JSON format with:
              - extractedText: The full OCR text.
              - barcodes: Array of strings (the decoded values).
              - documentType: A guess of what this document is (e.g. Receipt, ID Card, Invoice).
              - summary: A brief summary of the content.
            `,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            extractedText: { type: Type.STRING },
            barcodes: { type: Type.ARRAY, items: { type: Type.STRING } },
            documentType: { type: Type.STRING },
            summary: { type: Type.STRING }
          }
        }
      },
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Image analysis failed:", error);
    return null;
  }
};
