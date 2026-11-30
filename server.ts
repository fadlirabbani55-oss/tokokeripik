import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_N8N_WEBHOOK_URL =
  'https://automation-n8n.ayt7rd.easypanel.host/webhook/0eec560f-4d20-4467-af93-2f63d4410d70';

function extractReplyText(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const found = extractReplyText(item);
      if (found) return found;
    }
    return null;
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    const candidateKeys = [
      'output',
      'reply',
      'response',
      'answer',
      'message',
      'text',
      'content',
      'result',
    ];

    for (const key of candidateKeys) {
      if (typeof record[key] === 'string' && (record[key] as string).trim().length > 0) {
        return (record[key] as string).trim();
      }
    }

    if (record.data !== undefined) {
      const nested = extractReplyText(record.data);
      if (nested) return nested;
    }

    if (record.json !== undefined) {
      const nested = extractReplyText(record.json);
      if (nested) return nested;
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json());

  app.post('/api/chat', async (req, res) => {
    const { message, sessionId } = req.body ?? {};

    if (typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }

    const webhookUrl = process.env.N8N_WEBHOOK_URL || DEFAULT_N8N_WEBHOOK_URL;
    const cleanMessage = message.trim();
    const cleanSessionId =
      typeof sessionId === 'string' && sessionId.trim().length > 0
        ? sessionId.trim()
        : `lestari-${Date.now()}`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 55000);

      const n8nResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
        },
        body: JSON.stringify({
          message: cleanMessage,
          chatInput: cleanMessage,
          prompt: cleanMessage,
          text: cleanMessage,
          sessionId: cleanSessionId,
          action: 'sendMessage',
          source: 'lestari-sale-web',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const rawText = await n8nResponse.text();

      if (!n8nResponse.ok) {
        res.status(n8nResponse.status).json({
          error:
            n8nResponse.status === 404
              ? 'Layanan asisten belum aktif. Pastikan workflow n8n berstatus Active pada Production URL.'
              : `Layanan asisten merespons dengan status ${n8nResponse.status}.`,
          details: rawText,
        });
        return;
      }

      let parsedPayload: unknown = rawText;
      try {
        parsedPayload = JSON.parse(rawText);
      } catch {
        // Plain text response from Respond to Webhook node
      }

      const reply = extractReplyText(parsedPayload);

      if (!reply) {
        res.status(200).json({
          reply:
            'Pesan Anda telah diterima oleh sistem kami, namun respons teks dari webhook kosong.',
        });
        return;
      }

      res.status(200).json({ reply });
    } catch (error) {
      const isAbort = error instanceof Error && error.name === 'AbortError';
      res.status(502).json({
        error: isAbort
          ? 'Koneksi ke asisten melebihi batas waktu (30 detik). Silakan coba kembali.'
          : 'Gagal terhubung ke server webhook n8n. Periksa koneksi atau status workflow.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
