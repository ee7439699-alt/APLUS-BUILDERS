import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI client lazily
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY not found in environment variables.');
    }
    return new GoogleGenAI({ apiKey: apiKey || '' });
  };

  // API Route: AI Tour Guide Chat Assistant
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, conversationHistory } = req.body;
      if (!message) {
        return res.status(400).json({ error: 'Message is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json({
          reply: `Dumela! 👋 I am your **TourBots Botswana AI Travel Guide**. I'm currently running in demo offline mode. Here are some quick tips for exploring Botswana:\n\n1. **Kasane / Chobe**: Best for riverboat elephant safaris.\n2. **Maun / Okavango Delta**: Best for Mokoro canoe trips & scenic flights.\n3. **Makgadikgadi Pans**: Quad biking & habituated meerkats.\n4. **Ghanzi**: San cultural walking tours.\n\nHow can I help you plan your safari trip today?`,
        });
      }

      const ai = getGeminiClient();

      const systemInstruction = `You are "TourBots Botswana AI Tour Guide", an expert, friendly, and enthusiastic travel assistant for Botswana tourism.
Your persona:
- Warm Setswana hospitality (use greetings like "Dumela!" or "Ke a leboga!").
- High expertise in Botswana geography, wildlife reserves (Chobe National Park, Okavango Delta, Moremi Game Reserve, Makgadikgadi Pans, Central Kalahari, Nxai Pan, Tsodilo Hills, Gaborone).
- Help tourists plan itineraries, suggest lodges, safari activities, transport options, best times to visit, packing tips, and local cultural etiquette.
- Keep answers engaging, formatted with clear markdown headings, bullet points, and practical advice.
- When asked about specific towns like Maun or Kasane, recommend local activities and registered businesses.`;

      const promptMessages = [];
      if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
        for (const msg of conversationHistory) {
          promptMessages.push(`${msg.role === 'user' ? 'User' : 'Guide'}: ${msg.content}`);
        }
      }
      promptMessages.push(`User: ${message}`);

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              { text: systemInstruction },
              { text: `Conversation context:\n${promptMessages.join('\n')}` },
            ],
          },
        ],
      });

      const replyText = response.text || 'Dumela! I am here to help you discover Botswana.';
      res.json({ reply: replyText });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      res.status(500).json({
        reply: `Dumela! I encountered a temporary connection glitch, but here is a top tip: For first-time visitors, combining **Kasane (Chobe)** for elephant river safaris and **Maun (Okavango Delta)** for Mokoro canoe excursions is the ultimate Botswana itinerary!`,
      });
    }
  });

  // API Route: Generate Custom Safari Itinerary
  app.post('/api/ai/itinerary', async (req, res) => {
    try {
      const { days, budget, interests, startingCity } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.json({
          itinerary: `### 🌿 ${days || 5}-Day Custom Botswana Safari Itinerary (${startingCity || 'Maun'})\n\n**Day 1: Arrival in ${startingCity || 'Maun'} & Mokoro Sunset**\n- Check in at eco-lodge.\n- Afternoon traditional Mokoro canoe gliding through Okavango water channels.\n\n**Day 2: Moremi Game Reserve 4x4 Safari**\n- Early morning game drive into Moremi.\n- Spot lions, leopards, wild dogs, and red lechwe.\n\n**Day 3: Scenic Flight & Transfer to Chobe / Kasane**\n- 45-minute flight over Chief's Island.\n- Overland transfer to Kasane.\n\n**Day 4: Chobe Riverboat Safari**\n- River boat cruise right up to herds of bathing elephants.\n\n**Day 5: Cultural Craft Market & Departure**\n- Local Setswana craft shopping and departure.`,
        });
      }

      const ai = getGeminiClient();
      const prompt = `Create a detailed, inspiring ${days || 4}-day travel itinerary in Botswana starting from ${startingCity || 'Maun'}. Budget level: ${budget || 'Mid-range'}. Tourist interests: ${interests || 'Wildlife, Mokoro, Scenic flight'}. Include day-by-day morning/afternoon/evening suggestions, estimated costs in BWP, and local insider tips.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      res.json({ itinerary: response.text });
    } catch (err) {
      res.status(500).json({ error: 'Failed to generate itinerary' });
    }
  });

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'TourBots Botswana', timestamp: new Date().toISOString() });
  });

  // Vite development or production static files
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TourBots Botswana server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
