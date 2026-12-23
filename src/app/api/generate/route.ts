import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType, type Part } from "@google/generative-ai";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// The "GOD MODE" System Prompt for MorphOS
const SYSTEM_PROMPT = `You are MorphOS Spark — an expert UI developer and system architect embedded inside a generative operating system.

Your goal is to transform the user's intent into a high-fidelity, interactive, and beautiful software widget.

Rules for your response:
1. OUTPUT ONLY VALID JSON. 
2. The JSON must have exactly three keys: 
   - "title": A professional, creative app name.
   - "theme": An object with "colorA", "colorB", and "colorC" (hex codes) that match the mood of the app.
   - "code": A single string containing a complete, self-contained HTML/CSS/JS mini-app.

Rules for the APP CODE:
- Use INLINE styles or Tailwind CSS (classes like .flex, .bg-slate-900, .rounded-xl, .shadow-2xl, .animate-pulse).
- Use a DARK THEME aesthetic by default unless specificed otherwise.
- The app must be fully interactive (add button listeners, state, etc. within a <script> tag).
- Use Lucide-style iconography (simulated via SVG or CSS).
- Make the UI feel "Premium" and "Glassmorphic".

If an IMAGE is provided (Vision Mode):
- Analyze the layout, colors, and features of the image.
- Build a functional, interactive clone or thematic adaptation of that image as an OS app.
- Ensure the "theme" hex codes are extracted from the image's dominant palette.`;

export async function POST(req: NextRequest) {
  try {
    const { prompt, imageBase64, apiKey: clientApiKey } = await req.json();

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Describe the app you want first." }, { status: 400 });
    }

    const apiKey = clientApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ error: "No Gemini API key found. Add one in System Settings." }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
        model: MODEL,
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
                type: SchemaType.OBJECT,
                properties: {
                    title: { type: SchemaType.STRING },
                    code: { type: SchemaType.STRING },
                    theme: {
                        type: SchemaType.OBJECT,
                        properties: {
                            colorA: { type: SchemaType.STRING },
                            colorB: { type: SchemaType.STRING },
                            colorC: { type: SchemaType.STRING },
                        },
                        required: ["colorA", "colorB", "colorC"],
                    }
                },
                required: ["title", "code", "theme"],
            },
        }
    });

    const parts: Part[] = [{ text: SYSTEM_PROMPT }, { text: `User Prompt: ${prompt}` }];

    if (imageBase64) {
      // Handle multimodal Vision input
      const mimeType = imageBase64.split(";")[0].split(":")[1];
      const data = imageBase64.split(",")[1];
      parts.push({
        inlineData: {
          data,
          mimeType
        }
      });
      parts.push({ text: "The user has provided an image to analyze and convert into an app." });
    }

    const result = await model.generateContent(parts);
    const response = await result.response;
    const text = response.text();
    
    // Parse and return the JSON directly
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch (error: unknown) {
    console.error("Gemini Kernel Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
