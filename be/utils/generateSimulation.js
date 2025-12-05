import fs from "fs";
import { coderSystemPrompt } from "../utils/util.js";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import socket from "../io.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey:
    process.env.GEMINI_API_KEY,
});

export default async function generateSimulation(prompt, fileName) {
  console.log("generating simulation");
  const simPrompt = JSON.stringify(prompt);
  const file = `${fileName}.html`;
  const outputPath = path.join(__dirname, `../simulations/${file}`);

  let fileStream;

  try {
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "system",
          text: coderSystemPrompt,
        },
        {
          role: "user",
          text: simPrompt,
        },
      ],
    });
    fileStream = fs.createWriteStream(outputPath);
    for await (const chunk of response) {
      const content = chunk.text;
      if (content) {
        fileStream.write(content);
        process.stdout.write(content);
        socket.emit("code", content);
      }
    }
    socket.emit("generated", "DONE");
    fileStream.end();
    console.log(`\n\n✅ Success! File saved to ${outputPath}`);
    return {
      fileName: file,
      outputPath: outputPath,
    };
  } catch (error) {
    console.log(`\n\n❌ Error generating simulation: ${error}`);
    console.log(error);

    // 3. Check if fileStream exists before closing to prevent crashing
    if (fileStream) {
      fileStream.end();
    }
  }
}

