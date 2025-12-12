import { fileURLToPath } from "url";
import path from "path";

import ai from "./googleInstance.js";
import fs from "fs";
import { editingSystemPrompt } from "./util.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function editFile(req, res) {
  const { prompt, pathName } = req.body;
  console.log("Reading the file");

  const fileContent = await readFile(pathName);

  console.log("Generating the code");

  const htmlCode = await generateResponse(fileContent, prompt, pathName);
  res.json({
    message: "Edited",
    newHTMLCode: htmlCode,
  });
}

async function generateResponse(fileContent, prompt, pathName) {
  console.log(pathName);

  const arr = pathName.split("/");
  const fileName = arr[arr.length - 1];

  const outputPath = path.join(__dirname, `../simulations/${fileName}`);

  let fileStream;

  try {
    let data = "";
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "system",
          text: editingSystemPrompt,
        },
        {
          role: "user",
          text: `
        user prompt : ${prompt}
         this is the file ${fileContent}`,
        },
      ],
    });
    fileStream = fs.createWriteStream(outputPath);
    for await (const chunk of response) {
      const content = chunk.text;
      if (content) {
        fileStream.write(content);
        data += content;
        process.stdout.write(content);
      }
    }
    fileStream.end();
    return data;
  } catch (error) {
    console.log("error in editing the file");

    console.log(error);
    if (fileStream) {
      fileStream.end();
    }
  }
}

function readFile(pathName) {
  try {
    const content = fs.readFileSync(pathName, "utf8");
    const data = JSON.stringify(content);

    console.log("HTML content:", data);
    // Process the 'data' (HTML content)
    return data;
  } catch (err) {
    console.error("Error reading HTML file:", err);
  }
}

// readFile(
//   "C:/Users/91800/Desktop/code/ANIMATE_EDUCATION/be/simulations/newtons-third-law.html"
// );
export default editFile;
