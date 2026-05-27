import { GoogleGenerativeAI } from "@google/generative-ai";

interface StreamHandler {
  onToken: (token: string) => void;
  onComplete: () => void;
  onError: (error: string) => void;
}

export async function streamGemini(prompt: string, apiKey: string, handler: StreamHandler) {
  try {
    const activeKey = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
    if (!activeKey) {
      handler.onError("Missing Gemini API Key. Please provide it in Settings or set VITE_GEMINI_API_KEY in .env");
      return;
    }

    const genAI = new GoogleGenerativeAI(activeKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContentStream(prompt);

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        handler.onToken(text);
      }
    }

    handler.onComplete();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    handler.onError(message);
  }
}

