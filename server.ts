import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// AI Assistant endpoint
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history, videoMetadata } = req.body;

    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API Key is not configured. Please add your GEMINI_API_KEY in Settings > Secrets to enable the AI Video Assistant.",
      });
    }

    const systemInstruction = `You are "AI Video Assistant" (an integrated YouTube co-pilot). 
Your goal is to answer questions, summarize content, or discuss the video that the user is currently watching.
Always answer from the perspective of an advanced, friendly video expert.
Keep your responses relatively concise, scannable, and helpful. Use formatting like bullet points, bold text, and numbered lists where appropriate.

Here are the details of the video the user is currently watching on our replica:
- Title: "${videoMetadata?.title || "Unknown Video"}"
- Channel: "${videoMetadata?.channel || "Unknown Channel"}"
- Category: "${videoMetadata?.category || "Unknown"}"
- Description: "${videoMetadata?.description || "No description provided."}"

Feel free to use the general knowledge you have about this topic to answer queries if the user asks detailed questions. Ensure you represent the video content faithfully based on the details provided.`;

    // Reconstruct the contents format for ai.models.generateContent
    // Support history of messages: { role: 'user' | 'model', parts: [{ text: string }] }
    const formattedContents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        formattedContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text || msg.message || "" }],
        });
      });
    }

    // Append the new user message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "I was unable to generate a response. Please try again.";
    return res.json({ reply: replyText });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    return res.status(500).json({
      error: err.message || "An error occurred while communicating with Gemini API.",
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[YouTube Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
