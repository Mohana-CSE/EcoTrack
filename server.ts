import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface StudentContext {
  displayName?: string;
  department?: string;
  teamName?: string;
  ecoPoints?: number;
  streakDays?: number;
  pendingCount?: number;
  completedCount?: number;
  activeChallenges?: string[];
}

const SYSTEM_INSTRUCTION = `You are EcoAI, the recycling and electricity-saving advisor inside EcoTrack — Smart Campus Sustainability & Participation Tracker.

Tone and style:
- Concise, practical, encouraging, and grounded in everyday student life (dorms, study lounges, labs, recycling bins, e-waste kiosks, power strips, AC/lighting habits).
- Keep responses focused and readable (typically 2–5 short sentences or a compact bulleted list when comparing options).
- Do not use markdown code fences or fake system telemetry. Plain friendly prose with occasional bold emphasis is ideal.

Campus reference knowledge you can share naturally:
- Plastic & Can Recycling Drop: Student Union & dorm blue bins (+80 EcoPoints after admin verification).
- E-Waste & Battery Recycling Kiosk: 1st floor of Engineering Hall next to Room 104 (+110 EcoPoints on QR verification).
- Paper & Cardboard Drive: Library Commons & dorm docks (+220 EcoPoints for team drives).
- Saving Electricity actions: Lab Lights-Off Patrol (+120 pts), Phantom Load Unplug Audit (+95 pts), Daylight Study Hour (+150 pts), Dorm Lights-Off Hour challenge (+75 pts).
- Sorting rules: Rinse plastic bottles and aluminum cans for blue bins; flatten cardboard and keep paper dry; food scraps go to green compost; dead batteries/cables go to e-waste kiosk.
- Gold Canopy Tier threshold: 3,000 EcoPoints (Emerald Fellow starts at 5,000).
- EcoPoints are awarded only after campus admin verification of student submissions.

When student context is provided, tailor your advice specifically to their current EcoPoints, department, team, and remaining recycling or electricity-saving challenges.`;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'ecotrack-api' });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
        context?: unknown;
      };

      const message = typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Please enter a message for EcoAI.' });
        return;
      }
      if (message.length > 2000) {
        res.status(400).json({ error: 'Message is too long. Please keep it under 2,000 characters.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'EcoAI is currently unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
        });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const history: ChatMessageInput[] = rawHistory
        .filter(
          (item): item is ChatMessageInput =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as ChatMessageInput).role === 'user' || (item as ChatMessageInput).role === 'assistant') &&
            typeof (item as ChatMessageInput).text === 'string' &&
            (item as ChatMessageInput).text.trim().length > 0,
        )
        .slice(-10)
        .map((item) => ({
          role: item.role,
          text: item.text.trim().slice(0, 1500),
        }));

      const ctx = (body.context && typeof body.context === 'object' ? body.context : {}) as StudentContext;
      const contextLines: string[] = [];
      if (typeof ctx.displayName === 'string' && ctx.displayName.trim()) {
        contextLines.push(`Student: ${ctx.displayName.trim().slice(0, 80)}`);
      }
      if (typeof ctx.department === 'string' && ctx.department.trim()) {
        contextLines.push(`Department: ${ctx.department.trim().slice(0, 80)}`);
      }
      if (typeof ctx.teamName === 'string' && ctx.teamName.trim()) {
        contextLines.push(`Team: ${ctx.teamName.trim().slice(0, 80)}`);
      }
      if (typeof ctx.ecoPoints === 'number' && Number.isFinite(ctx.ecoPoints)) {
        const toGold = Math.max(0, 3000 - Math.round(ctx.ecoPoints));
        contextLines.push(`EcoPoints: ${Math.round(ctx.ecoPoints)} (${toGold > 0 ? `${toGold} pts away from Gold Canopy` : 'Gold Canopy achieved'})`);
      }
      if (typeof ctx.streakDays === 'number' && Number.isFinite(ctx.streakDays)) {
        contextLines.push(`Current streak: ${Math.round(ctx.streakDays)} days`);
      }
      if (typeof ctx.completedCount === 'number' && Number.isFinite(ctx.completedCount)) {
        contextLines.push(`Verified activities completed: ${Math.round(ctx.completedCount)}`);
      }
      if (typeof ctx.pendingCount === 'number' && Number.isFinite(ctx.pendingCount)) {
        contextLines.push(`Pending faculty reviews: ${Math.round(ctx.pendingCount)}`);
      }
      if (Array.isArray(ctx.activeChallenges) && ctx.activeChallenges.length > 0) {
        const cleaned = ctx.activeChallenges
          .filter((c): c is string => typeof c === 'string')
          .slice(0, 6)
          .map((c) => c.slice(0, 120));
        if (cleaned.length > 0) {
          contextLines.push(`Active challenges: ${cleaned.join('; ')}`);
        }
      }

      const instruction =
        contextLines.length > 0
          ? `${SYSTEM_INSTRUCTION}\n\nCurrent student context:\n${contextLines.join('\n')}`
          : SYSTEM_INSTRUCTION;

      const recentTranscript = history
        .map((item) => `${item.role === 'user' ? 'Student' : 'EcoAI'}: ${item.text}`)
        .join('\n');

      const promptInput = recentTranscript
        ? `Previous conversation:\n${recentTranscript}\n\nLatest student message:\n${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: instruction,
        input: promptInput,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EcoAI returned an empty response. Please try asking again.' });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('EcoAI error:', errMsg);
      if (
        errMsg.includes('API_KEY_INVALID') ||
        errMsg.includes('PERMISSION_DENIED') ||
        errMsg.includes('403')
      ) {
        res.status(403).json({
          error: 'The Gemini API key could not be authorized. Please check your key in Settings > Secrets.',
        });
        return;
      }
      if (errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('429')) {
        res.status(429).json({
          error: 'EcoAI rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      if (errMsg.includes('NOT_FOUND') || errMsg.includes('404')) {
        res.status(502).json({
          error: 'The configured AI model is currently unavailable. Please try again shortly.',
        });
        return;
      }
      res.status(500).json({
        error: 'EcoAI could not respond right now. Please try again in a moment.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EcoTrack server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EcoTrack server:', err);
  process.exit(1);
});
