import { GoogleGenAI } from "@google/genai";
import { fileSystemPrompt } from "./util.js";

const ai = new GoogleGenAI({
  apiKey:
    process.env.GEMINI_API_KEY,
});

async function getName(prompt) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "system",
          text: JSON.stringify(fileSystemPrompt),
        },
        {
          role: "user",
          text: prompt,
        },
      ],
    });
    const fileName = response.text;

    console.log(fileName);
    return fileName;
  } catch (error) {
    console.log(`error in creating filename`);

    console.log(error);
  }
}

const getFilename = async (req, res) => {
  const { prompt } = req.body;
  const name = await getName(prompt);
  res.json({
    fileName: name,
  });
};
export default getFilename;
