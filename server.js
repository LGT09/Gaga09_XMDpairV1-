
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import pino from 'pino';
import makeWASocket, { useMultiFileAuthState, makeInMemoryStore, Browsers, DisconnectReason } from '@whiskeysockets/baileys';
import { toDataURL, ensureDir, zipFolderBase64, withFooter } from './utils.js';
import { routeCommand } from './controllers/commands.js';
import QRCode from 'qrcode';

const logger = pino({ transport: { target: 'pino-pretty' } });

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/public', express.static(path.join(process.cwd(), 'public')));

const PORT = process.env.PORT || 3000;
const SESSION_DIR = process.env.SESSION_DIR || './session';
ensureDir(SESSION_DIR);

let lastQR = null;
let sock;
let store;

// Web Dashboard (views)
app.get('/', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'views/index.html'));
});

// API: get latest QR as data URL
app.get('/api/qr', async (req, res) => {
  if (!lastQR) return res.json({ ok: false, message: 'QR not ready' });
  const dataURL = await toDataURL(lastQR);
  res.json({ ok: true, dataURL });
});

// API: export session as base64 zip
app.get('/api/getsession', async (req, res) => {
  try {
    const b64 = zipFolderBase64(SESSION_DIR);
    res.json({ ok: true, session: b64 });
  } catch (e) {
    res.json({ ok: false, error: e.message });
  }
});

// API: set session by uploading a zip (base64)
app.post('/api/setsession', async (req, res) => {
  try {
    const { session } = req.body;
    if (!session) return res.json({ ok: false, error: 'Missing session' });
    const buf = Buffer.from(session, 'base64');
    // Simple apply: write temp zip then extract
    const tmp = path.join(SESSION_DIR, '..', 'session_upload.zip');
    fs.writeFileSync(tmp, buf);
    const AdmZip = (await import('adm-zip')).default;
    const zip = new AdmZip(tmp);
    zip.extractAllTo(SESSION_DIR, true);
    fs.unlinkSync(tmp);
    res.json({ ok: true });
  } catch (e) {
    res.json({ ok: false, error: e.message });
  }
});

// API: owner numbers save (just echoes; could persist)
app.post('/api/owners', (req, res) => {
  const { owners } = req.body;
  process.env.OWNERS = owners;
  res.json({ ok: true, owners });
});

// API: Deploy stubs
app.post('/api/deploy', (req, res) => {
  const { platform, repo } = req.body || {};
  const allowed = ['GitHub','Render','Railway','Heroku','Netlify','Codespaces','Hugging Face','Koyeb','Katabump','Talkdove','Termux'];
  if (!allowed.includes(platform)) return res.json({ ok:false, error:'Unsupported platform' });
  if (repo && !/^https?:\/\/github\.com\/LGT09\//i.test(repo)) return res.json({ ok:false, error:'Repo must be under github.com/LGT09/*' });
  return res.json({ ok: true, message: `Simulated deploy to ${platform}.` });
});

// Static
app.get('/health', (req,res)=>res.json({ ok:true }));

// WhatsApp socket
async function startSock() {
  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  store = makeInMemoryStore({ logger });
  sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
    browser: Browsers.macOS('Gaga09 XMD'),
    logger
  });
  store.bind(sock.ev);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) lastQR = qr;
    if (connection === 'close') {
      const shouldReconnect = (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut);
      logger.warn({ connection, shouldReconnect }, 'connection closed');
      if (shouldReconnect) startSock();
    } else if (connection === 'open') {
      lastQR = null;
      logger.info('✅ WhatsApp connected');
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    const m = messages?.[0];
    if (!m || !m.message) return;
    const sender = m.key.remoteJid;
    const isMe = m.key.fromMe;
    const body = m.message.conversation
      || m.message.extendedTextMessage?.text
      || m.message.imageMessage?.caption
      || m.message.videoMessage?.caption
      || '';

    // Auto-greet new users
    if (m.message?.protocolMessage?.type === 0) {
      await sock.sendMessage(sender, { text: withFooter('Welcome to Gaga09 XMD!', process.env) });
      return;
    }

    if (isMe) return;
    const result = await routeCommand({ text: body, sender, env: process.env });
    if (result?.text) {
      await sock.sendMessage(sender, { text: result.text });
    }
    // (media sending examples can be added here)
  });
}

startSock().catch(err => logger.error(err));

// Serve UI assets
app.use('/public', express.static('public'));

app.listen(PORT, () => {
  console.log(`LilGagaTraxx09 Panel v1 running on http://localhost:${PORT}`);
});
