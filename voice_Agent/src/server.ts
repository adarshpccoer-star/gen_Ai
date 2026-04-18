import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { askLLM } from "./openrouter.js";
import fs from 'fs';
import path from 'path';
import { error } from "console";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



// This function scans the AI text for your FILE: format
function saveFilesFromAI(text: string) {
    const fileRegex = /FILE:\s*(.*?)\nCONTENT:\s*([\s\S]*?)\nEND_FILE/g;
    let match;

    while ((match = fileRegex.exec(text)) !== null) {
        const fileName = match[1]?.trim();
        const content = match[2]?.trim();
        // Save it to a specific 'generated' folder
        const filePath = path.join(process.cwd(), 'output', fileName as string);
        
        // Ensure directory exists
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        
        fs.writeFileSync(filePath, content as string);
        console.log(`🛠️ Generated: ${fileName}`);
    }
}

// In your POST /chat route:
// const reply = await askLLM(userInput);
// saveFilesFromAI(reply);
// LLM endpoint
app.post("/chat", async (req, res) => {
  const userText = req.body.text;

 const aiResponse = await askLLM(userText); 

// Simple logic to detect a "file creation" request
saveFilesFromAI(aiResponse);

  res.json({ aiResponse });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});