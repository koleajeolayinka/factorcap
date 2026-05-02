import { NextResponse } from 'next/server';
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { username, correctCount, totalCount, topic } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Missing GEMINI_API_KEY' }, { status: 500 });
    }

    const genAI = new GoogleGenAI({ apiKey });

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: 'user',
          parts: [{ text: `A player named "${username}" just played a "Fact or Cap" trivia game about "${topic}". They got ${correctCount} out of ${totalCount} questions correct. Generate a single fun, personalized fact or observation about them based on their performance. Keep it short (1-2 sentences), playful, and encouraging.` }]
        }
      ],
      config: {
        systemInstruction: "You are a fun trivia game host. Generate a single short personalized fact/observation about the player based on their performance. Be playful and encouraging. Return only the text, no JSON or formatting.",
      }
    });

    const text = response.text;
    if (!text) {
      return NextResponse.json({ fact: 'You played the game!' });
    }

    return NextResponse.json({ fact: text.trim() });
  } catch (error: unknown) {
    console.error('Error generating fact:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
