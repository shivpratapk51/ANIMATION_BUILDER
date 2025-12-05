import { enhancePrompt } from "../utils/enhancePrompt.js";
import generateSimulation from "../utils/generateSimulation.js";

async function generate(prompt, fileName) {
  const enhancedPrompt = await enhancePrompt(prompt);
  console.log("generating simulation");
  const response = await generateSimulation(enhancedPrompt, fileName);
  console.log("code generated");
  return response;
}

export const generateAnimation = async (req, res) => {
  const { prompt, fileName } = req.body;
  const response = await generate(prompt, fileName);
  console.log(response);

  res.json({
    message: "Simulation generated successfully",
    file: response,
  });
};
