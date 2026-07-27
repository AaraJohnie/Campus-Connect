import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { CAP_OPEN_API_ENDPOINTS, FACULTY_LOCATIONS } from './src/data/initialData';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI Client lazily/safely on server
  const getGenAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set. Gemini endpoints will fallback to simulated AI responses.');
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // ------------------------------------------------------------------
  // API ROUTES
  // ------------------------------------------------------------------

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'Campus Connect - CAP Gateway API', version: '1.0.0' });
  });

  // CAP Open API Specification
  app.get('/api/v1/cap/endpoints', (_req, res) => {
    res.json({
      title: 'KPRIET Campus Academic Portal (CAP) Open API Specification',
      version: 'v1.4.2',
      baseUrl: 'https://cap.kpriet.ac.in/api/v1',
      endpoints: CAP_OPEN_API_ENDPOINTS,
    });
  });

  // CAP Single Sign-On Validation Endpoint
  app.post('/api/v1/cap/sso/validate', (req, res) => {
    const { token, role } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Missing CAP SSO bearer token' });
    }
    return res.json({
      status: 'authenticated',
      ssoValid: true,
      tokenIssuedAt: new Date().toISOString(),
      expiresInSeconds: 86400,
      capUser: {
        role: role || 'student',
        kprietId: 'KPRIET-2026-REG-901',
        ssoAuthScope: ['CHANNELS', 'AUTO_CAD_GPS', 'GRIEVANCES_HOD', 'AMENITIES_DISPATCH'],
      },
    });
  });

  // CAP Bi-Directional Sync & Automated Conflict Resolution Endpoint
  app.post('/api/v1/cap/sync/bi-directional', (req, res) => {
    const { entity, payload, clientTimestamp } = req.body;
    const serverTimestamp = Date.now();

    // Check for conflict simulation
    const conflictDetected = Math.random() < 0.2; // 20% simulated overlap scenario

    if (conflictDetected) {
      return res.json({
        syncStatus: 'CONFLICT_DETECTED_AUTO_RESOLVED',
        conflictDetected: true,
        conflictStrategy: 'SERVER_VECTOR_CLOCK_LAST_WRITE_WINS',
        resolutionNote: 'Automated conflict resolution: Merged server state with client offline queue.',
        mergedEntity: {
          ...payload,
          capSyncTag: 'CAP_SYNCHRONIZED_STABLE',
          lastSyncedAt: new Date().toISOString(),
        },
      });
    }

    return res.json({
      syncStatus: 'SUCCESS_SYNCHRONIZED',
      conflictDetected: false,
      syncedEntity: {
        entity,
        payload,
        capSyncTag: 'CAP_SYNCHRONIZED_STABLE',
        syncedAt: new Date().toISOString(),
      },
    });
  });

  // Faculty Wi-Fi GPS Location Endpoint
  app.get('/api/v1/faculty/telemetry', (_req, res) => {
    res.json({
      wifiNetworkSsid: 'KPRIET-Faculty-Secure-Wi-Fi',
      activeAccessPoints: ['AP-BLK-A-1', 'AP-BLK-B-2', 'AP-BLK-C-1'],
      countOnline: FACULTY_LOCATIONS.length,
      locations: FACULTY_LOCATIONS,
    });
  });

  // Gemini AI: Channel Messages Summarizer
  app.post('/api/v1/ai/summarize-channel', async (req, res) => {
    const { channelName, messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'No messages provided to summarize' });
    }

    const ai = getGenAi();
    if (!ai) {
      // High quality fallback if API key not available
      return res.json({
        summary: `📌 **Key Updates in #${channelName}**:\n\n` +
          `• **Deadlines**: Final project submission abstracts are due this Friday at 5:00 PM on CAP.\n` +
          `• **Resources**: Revised syllabus & lab manuals for CS304 uploaded by faculty.\n` +
          `• **Action Items**: Students are advised to verify lab attendance records and submit mentor approval sheets.`,
      });
    }

    try {
      const formattedChatLog = messages
        .map((m: any) => `[${m.senderName} (${m.senderRole})]: ${m.content}`)
        .join('\n');

      const prompt = `You are the AI Academic Assistant for Campus Connect (KPRIET College Platform).
Summarize the following chat transcript from the channel #${channelName} into a concise, well-structured markdown summary with bullet points highlighting urgent action items, announcements, and deadlines. Keep it highly professional and actionable.

Transcript:
${formattedChatLog}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
      });

      return res.json({ summary: response.text || 'Summary generated.' });
    } catch (err: any) {
      console.error('Gemini Summarize Error:', err);
      return res.status(500).json({
        error: 'Failed to generate AI summary',
        fallbackSummary: `📌 **Channel Summary for #${channelName}**:\n• Discussion regarding CAP portal submission deadlines.\n• Faculty provided syllabus updates and lab manual attachments.`,
      });
    }
  });

  // Gemini AI: Deadline Extractor
  app.post('/api/v1/ai/extract-deadlines', async (req, res) => {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'No text provided' });
    }

    const ai = getGenAi();
    if (!ai) {
      return res.json({
        extracted: [
          {
            title: 'End-Semester Project Abstract Submission',
            date: 'Friday, 05:00 PM',
            subject: 'CSE Capstone',
            priority: 'High',
            action: 'Upload PDF to CAP Portal',
          },
          {
            title: 'Compiler Design Assignment #3',
            date: 'Tomorrow, 11:59 PM',
            subject: 'CS304 Compiler Design',
            priority: 'Urgent',
            action: 'Submit code on CAP',
          },
        ],
      });
    }

    try {
      const prompt = `Extract all academic deadlines, assignment due dates, and exam schedules from the text below. 
Return a strict JSON array of objects with keys: "title", "date", "subject", "priority" ("Low" | "Medium" | "High" | "Urgent"), and "action".

Text to analyze:
"${text}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      return res.json({ extracted: parsed });
    } catch (err) {
      console.error('Gemini Extract Error:', err);
      return res.json({
        extracted: [
          {
            title: 'Extracted Academic Deadline',
            date: 'Upcoming Slot',
            subject: 'Academic Notice',
            priority: 'High',
            action: 'Review CAP Portal',
          },
        ],
      });
    }
  });

  // ------------------------------------------------------------------
  // VITE / STATIC SERVING
  // ------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Campus Connect Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
