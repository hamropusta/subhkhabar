import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

// Ensure uploads directory exists
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Load Firebase web config for verifying ID tokens via Google Identity Toolkit
let firebaseApiKey = '';
let adminEmail = 'dipimafauja@gmail.com';
try {
  const rawCfg = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf-8');
  const cfg = JSON.parse(rawCfg);
  firebaseApiKey = String(cfg.apiKey || '');
} catch {
  // Missing config handled fail-closed in auth middleware
}

function detectImageExtension(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) return 'png';
  // GIF: GIF87a / GIF89a
  if (
    buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) && buf[5] === 0x61
  ) return 'gif';
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return 'webp';
  return null;
}

async function verifyAdminBearer(authHeader: string | undefined): Promise<{ ok: boolean; status: number; error?: string }> {
  if (!firebaseApiKey) {
    return { ok: false, status: 500, error: 'Server auth config missing.' };
  }
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'कृपया पहिले Admin खाताबाट लगइन गर्नुहोस्।' };
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: 'Invalid auth token.' };
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) {
      return { ok: false, status: 401, error: 'लगइन सत्र मान्य छैन। कृपया फेरि लगइन गर्नुहोस्।' };
    }
    const data = (await resp.json()) as {
      users?: { email?: string; emailVerified?: boolean }[];
    };
    const user = data.users?.[0];
    if (!user || !user.emailVerified || (user.email || '').toLowerCase() !== adminEmail.toLowerCase()) {
      return { ok: false, status: 403, error: 'तस्बिर अपलोड गर्ने अनुमति Admin लाई मात्र छ।' };
    }
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 502, error: 'Authentication verification failed.' };
  }
}

async function start() {
  const app = express();
  app.disable('x-powered-by');

  // Serve uploaded images safely (no directory listing, nosniff)
  app.use('/uploads', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  }, express.static(UPLOADS_DIR, { maxAge: '7d', index: false }));

  // Authenticated Image Upload Endpoint (JSON base64 payload, max 5 MB decoded)
  app.post('/api/upload-image', express.json({ limit: '8mb' }), async (req, res) => {
    const authCheck = await verifyAdminBearer(req.headers.authorization);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const { dataUrl } = (req.body || {}) as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      res.status(400).json({ error: 'कृपया मान्य तस्बिर (JPG, PNG, WebP, GIF) छान्नुहोस्।' });
      return;
    }

    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const base64Part = dataUrl.slice(commaIdx + 1);
    const buffer = Buffer.from(base64Part, 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'तस्बिरको साइज 5 MB भन्दा कम हुनुपर्छ।' });
      return;
    }

    // Strict magic-bytes check blocks SVG, HTML, scripts, and disguised files
    const ext = detectImageExtension(buffer);
    if (!ext) {
      res.status(400).json({ error: 'JPG, PNG, WebP वा GIF तस्बिर मात्र अपलोड गर्न मिल्छ।' });
      return;
    }

    const fileName = `${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid destination path.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/uploads/${fileName}` });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
