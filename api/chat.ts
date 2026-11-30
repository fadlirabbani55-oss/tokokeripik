import type { IncomingMessage, ServerResponse } from 'http';

export const maxDuration = 60;

const DEFAULT_N8N_WEBHOOK_URL =
  'https://automation-n8n.ayt7rd.easypanel.host/webhook/0eec560f-4d20-4467-af93-2f63d4410d70';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status?: (statusCode: number) => VercelResponse;
  json?: (body: unknown) => void;
}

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

function sendJson(res: VercelResponse, statusCode: number, body: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

async function readRequestBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }

  if (typeof req.body === 'string' && req.body.trim().length > 0) {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }

  if (chunks.length === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Metode tidak diizinkan. Gunakan POST.' });
    return;
  }

  const body = await readRequestBody(req);
  const { message, sessionId } = body;

  if (typeof message !== 'string' || message.trim().length === 0) {
    sendJson(res, 400, { error: 'Pesan tidak boleh kosong.' });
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
      sendJson(res, n8nResponse.status, {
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
      sendJson(res, 200, {
        reply:
          'Pesan Anda telah diterima oleh sistem kami, namun respons teks dari webhook kosong.',
      });
      return;
    }

    sendJson(res, 200, { reply });
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    sendJson(res, 502, {
      error: isAbort
        ? 'Koneksi ke asisten melebihi batas waktu. Silakan coba kembali.'
        : 'Gagal terhubung ke server webhook n8n. Periksa koneksi atau status workflow.',
    });
  }
}
