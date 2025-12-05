import { enhanceSystemPrompt } from "./util.js";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey:
    process.env.GEMINI_API_KEY,
});

export async function enhancePrompt(prompt) {
  try {
    let data = "";
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "system",
          text: enhanceSystemPrompt,
        },
        {
          role: "user",
          text: prompt,
        },
      ],
    });
    for await (const chunk of response) {
      const content = chunk.text;
      if (content) {
        data += content;
        process.stdout.write(content);
      }
    }

    return {
      prompt: data,
    };
  } catch (error) {
    console.log(error);
    return {
      status: "error in enhancing the prompt",
      error: error,
    };
  }
}