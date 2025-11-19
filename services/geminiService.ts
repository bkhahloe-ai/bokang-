import { GoogleGenAI, Type } from "@google/genai";
import { QuizQuestion, QuestionType } from "../types";

const getAI = () => {
  // Ensure process.env is accessed safely or assume it exists as per instructions
  // Instantiating inside function prevents top-level crash if process is undefined at module load
  const apiKey = process.env.API_KEY || '';
  return { ai: new GoogleGenAI({ apiKey }), apiKey };
};

export const generateTutorResponse = async (
  subject: string,
  grade: string,
  query: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<string> => {
  const { ai, apiKey } = getAI();
  if (!apiKey) return "API Key not configured. Please check environment variables.";

  try {
    const model = "gemini-2.5-flash";
    const systemInstruction = `You are an expert high school tutor for ${subject} at the ${grade} level. 
    Be encouraging, clear, and concise. Use formatting like bolding key terms and lists where appropriate.
    Explain concepts simply but accurately.`;

    const chat = ai.chats.create({
      model,
      config: { systemInstruction },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.text }] }))
    });

    const response = await chat.sendMessage({ message: query });
    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini Tutor Error:", error);
    return "An error occurred while connecting to the tutor. Please try again.";
  }
};

export const generateQuiz = async (subject: string, grade: string, topic: string): Promise<QuizQuestion[]> => {
  const { ai, apiKey } = getAI();
  
  if (!apiKey) {
    // Fallback mock data with diverse types
    return [
      {
        type: 'multiple-choice',
        question: "What is the derivative of x^2?",
        options: ["x", "2x", "x^2", "2"],
        correctIndex: 1,
        explanation: "Power rule: nx^(n-1)"
      },
      {
        type: 'fill-in-blank',
        question: "The force that attracts a body toward the center of the earth is called _____.",
        correctAnswer: "gravity",
        explanation: "Gravity is the universal force of attraction acting between all matter."
      },
      {
        type: 'matching',
        question: "Match the element to its symbol",
        pairs: [
          { left: "Hydrogen", right: "H" },
          { left: "Helium", right: "He" },
          { left: "Gold", right: "Au" }
        ],
        explanation: "H is Hydrogen, He is Helium, Au is Gold (Aurum)."
      },
      {
        type: 'sequencing',
        question: "Order the planets from the sun",
        correctOrder: ["Mercury", "Venus", "Earth", "Mars"],
        explanation: "Mercury is closest, followed by Venus, Earth, and Mars."
      }
    ] as QuizQuestion[];
  }

  try {
    const prompt = `Generate 5 interactive quiz questions for ${grade} ${subject} regarding "${topic}". 
    Include a mix of question types: 'multiple-choice', 'fill-in-blank', 'matching', and 'sequencing'.
    
    Return a JSON array where each object has a 'type' field and the necessary data for that type.
    - multiple-choice: options (array), correctIndex (int)
    - fill-in-blank: correctAnswer (string)
    - matching: pairs (array of objects with left/right)
    - sequencing: correctOrder (array of strings)
    
    All must have 'question' and 'explanation'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING, enum: ["multiple-choice", "fill-in-blank", "matching", "sequencing"] },
              question: { type: Type.STRING },
              explanation: { type: Type.STRING },
              // Specific fields
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctIndex: { type: Type.INTEGER },
              correctAnswer: { type: Type.STRING },
              pairs: { 
                type: Type.ARRAY, 
                items: { 
                    type: Type.OBJECT, 
                    properties: { left: { type: Type.STRING }, right: { type: Type.STRING } } 
                } 
              },
              correctOrder: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as QuizQuestion[];
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    return [];
  }
};

export const generateExamQuestion = async (subject: string, grade: string): Promise<string> => {
  const { ai, apiKey } = getAI();
  if (!apiKey) return "API Key missing. Cannot generate exam question.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a difficult, previous-exam style long-form question for ${grade} ${subject}. 
      Include the total marks (e.g., [15 Marks]). 
      After the question, provide a detailed memorandum/solution hidden under a 'Solution' header.
      Format in Markdown.`
    });
    return response.text || "Failed to generate question.";
  } catch (error) {
    console.error("Gemini Exam Error:", error);
    return "Error generating exam question.";
  }
};