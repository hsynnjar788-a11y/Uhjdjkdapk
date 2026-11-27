import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();

app.use(express.json({ limit: "10mb" }));

// Lazy GoogleGenAI client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Default story data provided by the user
const DEFAULT_STORY = {
  title: "موقع غريب في ليلة هادئة",
  voiceDirection: "صوت رجل، هادئ جدًا، مخيف، غامض، وبسرعة بطيئة مع وقفات درامية محسوبة.",
  sections: [
    {
      id: "intro-1",
      text: "في ليلة هادية... كان أحمد بيتصفح الإنترنت لوحده.",
      pauseAfterMs: 1200,
      ambience: "rain_drone",
      tone: "هادئ، غامض، متريث",
    },
    {
      id: "intro-2",
      text: "وفجأة... ظهر قدامه موقع غريب... مكنش عمره شافه قبل كده.",
      pauseAfterMs: 1400,
      ambience: "glitch_hum",
      tone: "مفاجأة خافتة، نبرة تحذيرية",
    },
    {
      id: "shock-1",
      text: "وكان أغرب حاجة... إن الموقع... كاتب رقم تليفونه.",
      pauseAfterMs: 1500,
      ambience: "tension_rise",
      tone: "صدمة هامسة، توجس",
    },
    {
      id: "ring-1",
      text: "قبل ما يفهم أي حاجة... تليفونه رِن.",
      pauseAfterMs: 1800,
      ambience: "phone_ring",
      tone: "مباغتة، رعب حابس للأنفاس",
    },
    {
      id: "answer-1",
      text: "المكالمة كانت من رقم مجهول... لكنه... رد.",
      pauseAfterMs: 1600,
      ambience: "silence_eerie",
      tone: "تردد، حذر مميت",
    },
    {
      id: "silence-1",
      text: "في البداية... مفيش صوت.",
      pauseAfterMs: 2000,
      ambience: "heartbeat_slow",
      tone: "سكون مطبق، ترقب مرعب",
    },
    {
      id: "voice-1",
      text: "وبعدين... سمع صوتًا من الطرف الآخر.",
      pauseAfterMs: 1400,
      ambience: "low_drone",
      tone: "انكشاف، همس مريب",
    },
    {
      id: "twist-1",
      text: "لكن الصوت... كان صوته هو.",
      pauseAfterMs: 1800,
      ambience: "horror_chord",
      tone: "ذهول، رعب نفسي عميق",
    },
    {
      id: "camera-1",
      text: "أحمد بص على شاشة الموبايل... وكانت الكاميرا مفتوحة.",
      pauseAfterMs: 1500,
      ambience: "shiver",
      tone: "ارتباك بارد، فزع",
    },
    {
      id: "camera-2",
      text: "لكن الكاميرا... كانت بتصوره... من وراه.",
      pauseAfterMs: 1800,
      ambience: "paranoia",
      tone: "قشعريرة، إدراك مميت",
    },
    {
      id: "screen-1",
      text: "المكالمة انتهت... لكن قبل ما الشاشة تطفي... ظهرت رسالة واحدة.",
      pauseAfterMs: 2500,
      ambience: "long_pause",
      tone: "وقفة طويلة، هدوء ما قبل العاصفة",
    },
    {
      id: "climax-1",
      text: "أنا مش جوه الموبايل...",
      pauseAfterMs: 1800,
      ambience: "whisper_echo",
      tone: "همس هادئ ومخيف جدًا",
    },
    {
      id: "climax-2",
      text: "أنا... وراك.",
      pauseAfterMs: 3000,
      ambience: "chilling_finish",
      tone: "نهاية باردة، اقتراب قاتل",
    },
  ],
};

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", hasApiKey: !!process.env.GEMINI_API_KEY });
});

app.get("/api/story", (_req: Request, res: Response) => {
  res.json(DEFAULT_STORY);
});

// Endpoint to generate audio via Gemini TTS
app.post("/api/generate-speech", async (req: Request, res: Response) => {
  try {
    const {
      text,
      voiceDirection = "رجل، هادئ جدًا، مخيف، غامض، وبسرعة بطيئة",
      voiceName = "Charon", // 'Charon' (male, deep, solemn), 'Fenrir' (male, gravelly, menacing), 'Puck'
    } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "نص القصة مطلوب" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error: "مفتاح GEMINI_API_KEY غير متوفر على الخادم",
        needsApiKey: true,
      });
    }

    // Prompt the TTS model with specific voice acting instructions
    const promptWithDirection = `Say in a very calm, creepy, mysterious, slow, chilling male voice with dramatic pauses:
${text}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: promptWithDirection }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    const part = candidate?.content?.parts?.[0];
    const audioData = part?.inlineData?.data;
    const mimeType = part?.inlineData?.mimeType || "audio/pcm;rate=24000";

    if (!audioData) {
      return res.status(502).json({
        error: "لم يتم استلام بيانات صوتية من نموذج الذكاء الاصطناعي",
      });
    }

    res.json({
      audioData,
      mimeType,
      voiceName,
      voiceDirection,
    });
  } catch (error: any) {
    console.error("Speech generation error:", error);
    res.status(500).json({
      error: error?.message || "فشل توليد الصوت، يرجى المحاولة لاحقًا",
    });
  }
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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
