import { GoogleGenAI, Type } from "@google/genai";
import { AIReview } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the response schema for strict JSON output
const reviewSchema = {
  // Fix: Use Type instead of SchemaType as per guidelines
  type: Type.OBJECT,
  properties: {
    thinkingProcess: {
      type: Type.OBJECT,
      properties: {
        questionType: { type: Type.STRING },
        corePoints: { type: Type.STRING },
        frameworkAnalysis: { type: Type.STRING },
        missingPoints: { 
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        goodPoints: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["questionType", "corePoints", "frameworkAnalysis", "missingPoints", "goodPoints"]
    },
    suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          problem: { type: Type.STRING },
          optimized: { type: Type.STRING },
          reason: { type: Type.STRING }
        },
        required: ["original", "problem", "optimized", "reason"]
      }
    },
    referenceAnswer: {
      type: Type.OBJECT,
      properties: {
        text: { type: Type.STRING },
        keyTakeaways: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      },
      required: ["text", "keyTakeaways"]
    },
    score: { type: Type.NUMBER }
  },
  required: ["thinkingProcess", "suggestions", "referenceAnswer", "score"]
};

export const analyzeInterview = async (question: string, transcript: string): Promise<AIReview> => {
  try {
    const prompt = `
    You are a senior civil service interview examiner (Chinese Government context). 
    Analyze the following interview response strictly based on the provided JSON schema.

    Question: ${question}
    Candidate's Transcript: ${transcript}

    Requirements:
    1. Tone: Professional, constructive, encouraging, but strict on logic.
    2. Thinking Process: Analyze the candidate's framework vs. standard government thinking frameworks (e.g., What-Why-How).
    3. Suggestions: Identify 2-3 specific weak sentences and rewrite them using "government office" style language (more formal, structured).
    4. Reference Answer: Provide a high-scoring, structured answer example.
    5. Language: Output MUST be in Simplified Chinese.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reviewSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIReview;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("AI Analysis failed:", error);
    // Return a fallback mock object in case of API failure to prevent app crash during demo
    return {
      thinkingProcess: {
        questionType: "分析失败",
        corePoints: "无法连接AI服务",
        frameworkAnalysis: "请检查网络配置或API Key",
        missingPoints: [],
        goodPoints: []
      },
      suggestions: [],
      referenceAnswer: { text: "AI服务暂时不可用", keyTakeaways: [] },
      score: 0
    };
  }
};

export const getSmartHints = async (transcriptChunk: string, question: string): Promise<string[]> => {
    // Real-time analysis of the latest speech chunk
    try {
        const prompt = `
        Context: Civil Service Interview Practice (China).
        Question: "${question}"
        User's latest speech context (last 15s): "${transcriptChunk}"

        Task: Provide 1 specific, constructive intervention tip (15-30 Chinese characters) to help the user RIGHT NOW.
        
        Requirements:
        1. Be Specific & Descriptive: Do NOT use generic 2-4 character phrases like "Analyze phenomenon". 
        2. Format: "Action + Specific Content/Angle".
           - Example 1: "💡 现象分析：说明全职儿女背后的就业压力与家庭观念变化" (Instead of "Analyze phenomenon")
           - Example 2: "💡 逻辑拓展：不仅要谈个人选择，还要分析社会保障体系的不足"
           - Example 3: "💡 对策建议：政府应提供更精准的就业指导和心理疏导服务"
        3. Trigger Logic:
           - If user is stuck: Give a specific angle related to the Question Keywords.
           - If user is just stating facts: Prompt for deeper cause/impact analysis.
           - If user is finishing: Suggest summarizing with a high-level policy outlook.

        Output: JUST the Chinese text. No labels like "Response:".
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const text = response.text?.trim();
        return text ? [text] : [];
    } catch (e) {
        return [];
    }
}

export const analyzeUserVisual = async (imageBase64: string): Promise<string | null> => {
  try {
    // Determine mime type from base64 string
    const match = imageBase64.match(/^data:(image\/[a-z]+);base64,/);
    const mimeType = match ? match[1] : "image/jpeg"; // Default to jpeg if not found, since we primarily send jpeg now

    // Strip header
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpg|jpeg);base64,/, "");
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: {
        parts: [
            { inlineData: { mimeType: mimeType, data: cleanBase64 } },
            { text: "This is a candidate practicing for a professional government interview. Analyze their facial expression and posture. If they look nervous, are frowning, looking away, or slouching, provide a SHORT 4-character Chinese advice (e.g. '保持微笑', '直视镜头', '挺直腰背'). If they look good/professional, return 'OK'." }
        ]
      }
    });

    const text = response.text?.trim();
    if (text && text !== 'OK' && text.length < 10) {
        return text;
    }
    return null;
  } catch (e) {
    console.error("Visual analysis failed", e);
    return null;
  }
}