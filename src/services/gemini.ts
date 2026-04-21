import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface StudyResult {
  summary: string[];
  importantQuestions: string[];
  mcqs: {
    question: string;
    options: string[];
    answer: string;
  }[];
  simpleExplanation: string;
}

export async function processStudyMaterial(
  content: string | { data: string; mimeType: string }
): Promise<StudyResult> {
  const model = "gemini-3-flash-preview";

  const prompt = `
    Analyze the provided study material and generate the following:
    1. A summary in exactly 5 bullet points.
    2. Exactly 5 important questions based on the content.
    3. Exactly 3 Multiple Choice Questions (MCQs) with 4 options each and the correct answer.
    4. A simple, beginner-friendly explanation of the core concepts.
    
    Return the result in JSON format.
  `;

  const contents = typeof content === "string" 
    ? [content, prompt]
    : [{ inlineData: content }, { text: prompt }];

  const response = await ai.models.generateContent({
    model,
    contents: { parts: contents.map(c => typeof c === 'string' ? { text: c } : c) },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "5 bullet points summarizing the text",
          },
          importantQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "5 important questions",
          },
          mcqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                },
                answer: { type: Type.STRING },
              },
              required: ["question", "options", "answer"],
            },
            description: "3 MCQs",
          },
          simpleExplanation: {
            type: Type.STRING,
            description: "Beginner-friendly explanation",
          },
        },
        required: ["summary", "importantQuestions", "mcqs", "simpleExplanation"],
      },
    },
  });

  if (!response.text) {
    throw new Error("Failed to generate content");
  }

  return JSON.parse(response.text);
}
