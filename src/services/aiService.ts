import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  isCyberCrime: boolean;
  detectedCrimes: {
    type: string;
    section: string;
    description: string;
    penalty: string;
  }[];
  advice: string;
  confidence: number;
}

export async function analyzeConversation(
  input: string | { data: string; mimeType: string },
  country: string = "India"
): Promise<AnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are a legal AI assistant specializing in cybercrime laws, specifically the Bharatiya Nyaya Sanhita (BNS) for India and general international cyber laws for other regions.
    Your task is to analyze screenshots or text of online conversations to identify potential cybercrimes.
    
    For the selected country: ${country}
    
    If the country is India, prioritize BNS (Bharatiya Nyaya Sanhita) sections.
    Common cybercrimes to look for:
    - Cyberstalking
    - Online Harassment / Bullying
    - Identity Theft / Impersonation
    - Extortion / Sextortion
    - Hate Speech
    - Defamation
    - Financial Fraud
    
    Output your analysis in strict JSON format with the following structure:
    {
      "isCyberCrime": boolean,
      "detectedCrimes": [
        {
          "type": "string (e.g., Cyberstalking)",
          "section": "string (e.g., BNS Section 78)",
          "description": "string (brief explanation of why this applies)",
          "penalty": "string (as per the law)"
        }
      ],
      "advice": "string (what the user should do next, e.g., report to cybercell.gov.in)",
      "confidence": number (0-1)
    }
    
    Be objective and professional. If no crime is detected, set isCyberCrime to false and provide reassuring advice.
  `;

  const contents = typeof input === 'string' 
    ? { parts: [{ text: `Analyze this conversation text: ${input}` }] }
    : { parts: [
        { inlineData: input },
        { text: "Analyze this screenshot of a conversation for potential cybercrimes." }
      ]};

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
}
