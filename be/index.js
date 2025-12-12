import express from "express";
import "dotenv/config";
import { generateAnimation } from "./controllers/generateAnimation.js";
import cors from "cors";
import getFilename from "./utils/getFilename.js";
import renderFile from "./utils/render.js";
import editFile from "./utils/editFile.js";

const PORT = process.env.PORT || 8080;

const app = express();

app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello, World!");
});


app.get('/renderFile', renderFile)


app.post("/v1/api/filename", getFilename);


app.post("/v1/api/edit", editFile)

app.post("/v1/api/generate", generateAnimation);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
