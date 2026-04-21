
// Add type declaration to avoid "process is not defined" error during build
declare const process: any;

import { GoogleGenAI, Type, Schema, ThinkingLevel } from "@google/genai";
import { ClinicalData, RiskResult, USGResult, CTGFeatures, CTGResult, LocationSearchResult, GroundingChunk, DietPlan, Language } from "../types";

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key not found. Please ensure GEMINI_API_KEY is set in your environment.");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeClinicalRisk = async (data: ClinicalData, language: Language = 'en'): Promise<RiskResult> => {
  const ai = getAiClient();
  
  const prompt = `Analyze maternal risk (0-10) and category (Low/Moderate/High).
    Data: Age ${data.age}, SES ${data.socioEconomicStatus}, BMI ${data.bmi.toFixed(1)}, GA ${data.gestationalAge}w, Parity ${data.parity}, Prev C-Sec ${data.previousCSection}, BP ${data.systolicBP}/${data.diastolicBP}, FHR ${data.fetalHeartRate}, FH ${data.fundalHeight}, Hb ${data.hemoglobin}, Protein ${data.urineProtein}, Diabetes ${data.diabetes}, Edema ${data.edema}, Bleeding ${data.bleeding}.
    Language: ${language}. Use very simple words for recommendation.`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      score: { type: Type.INTEGER },
      category: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
      recommendation: { type: Type.STRING },
      referralAction: { type: Type.STRING },
    },
    required: ["score", "category", "recommendation", "referralAction"],
  };

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as RiskResult;
  }
  throw new Error("Failed to analyze clinical data");
};

export const analyzeUSGImage = async (base64Image: string): Promise<USGResult> => {
  const ai = getAiClient();

  const prompt = `Extract fetal biometry (BPD, HC, AC, FL, EFW, GA) from USG image. 
    Convert cm to mm, kg to g. GA "28w 3d" -> 28.4. 
    If missing, estimate from GA. 
    Classify: "Normal Growth", "Suspected FGR", "Confirmed FGR".`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      metrics: {
        type: Type.OBJECT,
        properties: {
          bpd: { type: Type.NUMBER },
          hc: { type: Type.NUMBER },
          ac: { type: Type.NUMBER },
          fl: { type: Type.NUMBER },
          efw: { type: Type.NUMBER },
          gestationalAge: { type: Type.NUMBER },
        },
      },
      diagnosis: { type: Type.STRING, enum: ["Normal Growth", "Suspected FGR", "Confirmed FGR"] },
      reasoning: { type: Type.STRING },
    },
    required: ["metrics", "diagnosis", "reasoning"],
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as USGResult;
  }
  throw new Error("Failed to analyze USG");
};

export const analyzeCTGData = async (features: CTGFeatures): Promise<CTGResult> => {
  const ai = getAiClient();

  const prompt = `
    Classify the Fetal Heart Rate trace based on these extracted features.
    Classify as Normal, Suspicious, or Pathological according to FIGO guidelines.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      classification: { type: Type.STRING, enum: ["Normal", "Suspicious", "Pathological"] },
      confidence: { type: Type.NUMBER },
      reasoning: { type: Type.STRING },
    },
    required: ["classification", "confidence", "reasoning"],
  };

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as CTGResult;
  }
  throw new Error("Failed to analyze CTG");
};

export const extractCTGFeaturesFromImage = async (base64Image: string): Promise<CTGFeatures> => {
  const ai = getAiClient();

  const prompt = `Extract CTG features from image: Baseline FHR, Accelerations, Contractions, Decelerations (Light, Severe, Prolonged), STV. 
    Return numeric estimations. If undetectable, provide reasonable clinical estimate.`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      baseline_heart_rate: { type: Type.NUMBER, nullable: true },
      accelerations: { type: Type.NUMBER, nullable: true },
      fetal_movement: { type: Type.NUMBER, nullable: true },
      uterine_contractions: { type: Type.NUMBER, nullable: true },
      light_decelerations: { type: Type.NUMBER, nullable: true },
      severe_decelerations: { type: Type.NUMBER, nullable: true },
      prolonged_decelerations: { type: Type.NUMBER, nullable: true },
      abnormal_short_term_variability: { type: Type.NUMBER, nullable: true },
      mean_value_of_short_term_variability: { type: Type.NUMBER, nullable: true },
    },
    required: ["baseline_heart_rate", "accelerations", "uterine_contractions"]
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as CTGFeatures;
  }
  throw new Error("Failed to extract features from CTG image");
};

export const findNearbyMedicalCenters = async (
  location: { lat?: number; lon?: number; query?: string },
  language: Language = 'en'
): Promise<LocationSearchResult> => {
  const ai = getAiClient();
  
  const langName = language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : 'English';

  const prompt = `
    Find the 5 nearest government hospitals, Community Health Centers (CHC), District Hospitals, or Primary Health Centers (PHC)
    ${location.query ? `near ${location.query}` : "relative to the user's current location"}.
    Focus on facilities likely to offer maternity services (Pradhan Mantri Surakshit Matritva Abhiyan - PMSMA).
    
    Important: Provide the output details (Hospital Name, Address, etc.) in ${langName} if possible, or keep names in English but describe address in ${langName}.
    
    For each center, strictly follow this format:
    
    1. **[Name of Hospital]**
       * **Address:** [Full Address with Pincode]
       * **Distance:** [Approximate Distance]
       
    Make sure the address is accurate and complete.
  `;

  const config: any = {
    tools: [{ googleMaps: {} }],
  };

  if (location.lat !== undefined && location.lon !== undefined && !location.query) {
    config.toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: location.lat,
          longitude: location.lon,
        },
      },
    };
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      ...config,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
  });

  return {
    text: response.text || "No information found.",
    groundingChunks: (response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[]) || [],
  };
};

export const generateDietPlan = async (
  preference: string, 
  trimester: string, 
  conditions: string[],
  language: Language = 'en'
): Promise<DietPlan> => {
  const ai = getAiClient();

  const prompt = `
    Generate a 1-day sample Indian diet plan for a pregnant woman.
    
    Context:
    - Dietary Preference: ${preference}
    - Pregnancy Stage: ${trimester}
    - Medical Conditions: ${conditions.join(", ") || "None"}
    
    Requirements:
    - Respond in ${language === 'hi' ? 'Hindi' : language === 'mr' ? 'Marathi' : 'English'}.
    - Use locally available Indian ingredients.
    - Provide a hydration tip.
    - List 3 specific foods to avoid.
    - Provide a short summary of what this overall plan is "Rich in" (e.g., "Iron, Folic Acid, and Calcium").
    - Provide an estimated daily nutritional summary (Calories, Protein, Iron, Folic Acid).
    - Important: For the JSON structure keys (time, name, description, richIn, nutritionalSummary, calories, protein, iron, folicAcid), keep the keys in English, but the VALUES should be in ${language}.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      meals: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            nutrients: { type: Type.STRING },
          }
        }
      },
      hydrationTip: { type: Type.STRING },
      avoidList: { type: Type.ARRAY, items: { type: Type.STRING } },
      richIn: { type: Type.STRING },
      nutritionalSummary: {
        type: Type.OBJECT,
        properties: {
          calories: { type: Type.STRING },
          protein: { type: Type.STRING },
          iron: { type: Type.STRING },
          folicAcid: { type: Type.STRING }
        },
        required: ["calories", "protein", "iron", "folicAcid"]
      }
    },
    required: ["meals", "hydrationTip", "avoidList", "richIn", "nutritionalSummary"]
  };

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as DietPlan;
  }
  throw new Error("Failed to generate diet plan");
};

export const chatWithMatriBot = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
  const ai = getAiClient();
  const chat = ai.chats.create({
    model: "gemini-3.1-flash-lite-preview",
    config: {
      systemInstruction: "You are MatriBot, a helpful and empathetic maternal health assistant for rural India. Answer questions about pregnancy, hygiene, nutrition, and government schemes (PMSMA, JSY). Reply in the same language as the user (English, Hindi, or Marathi). Use very simple words. If a symptom sounds dangerous (bleeding, severe pain), advise visiting a doctor immediately. Use proper Markdown for formatting (e.g., **bold** for emphasis, * for bullet points with a space after the asterisk).",
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
    history: history
  });

  const response = await chat.sendMessage({ message });
  return response.text || "I am unable to answer right now.";
};

export const chatWithMatriBotStream = async (
  history: {role: string, parts: {text: string}[]}[], 
  message: string,
  onChunk: (text: string) => void
): Promise<string> => {
  const ai = getAiClient();
  const chat = ai.chats.create({
    model: "gemini-3.1-flash-lite-preview",
    config: {
      systemInstruction: "You are MatriBot, a helpful and empathetic maternal health assistant for rural India. Answer questions about pregnancy, hygiene, nutrition, and government schemes (PMSMA, JSY). Reply in the same language as the user (English, Hindi, or Marathi). Use very simple words. If a symptom sounds dangerous (bleeding, severe pain), advise visiting a doctor immediately. Use proper Markdown for formatting (e.g., **bold** for emphasis, * for bullet points with a space after the asterisk).",
      thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
    },
    history: history
  });

  const response = await chat.sendMessageStream({ message });
  let fullText = "";
  for await (const chunk of response) {
    const text = chunk.text || "";
    fullText += text;
    onChunk(text);
  }
  return fullText;
};
