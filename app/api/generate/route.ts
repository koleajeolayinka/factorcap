import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { topic, questionCount } = await req.json();

    if (!topic || !questionCount) {
      return NextResponse.json({ error: 'Missing topic or questionCount' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Missing GEMINI_API_KEY. Please set it in your .env.local file.' }, { status: 500 });
    }

    const genAI = new GoogleGenAI({ apiKey });
    
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { 
          role: 'user', 
          parts: [{ text: `Generate ${questionCount || 10} trivia questions about ${topic || 'general knowledge'}. Each question should be a statement that is either a Fact or Cap (lies).` }] 
        }
      ],
      config: {
        systemInstruction: "You are a trivia game engine for 'Fact or Cap'. Generate an exact JSON array of objects containing { statement: string, isFact: boolean }. 'isFact' is true for Fact, false for Cap. Do not include markdown formatting or backticks.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              statement: { type: Type.STRING },
              isFact: { type: Type.BOOLEAN }
            },
            required: ["statement", "isFact"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json({ error: 'No content generated' }, { status: 500 });
    }

    const json = JSON.parse(text);
    return NextResponse.json(json);
  } catch (error: unknown) {
    console.error('Error generating trivia:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
