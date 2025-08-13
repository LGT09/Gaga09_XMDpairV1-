
import fs from 'fs';
import path from 'path';
import QRCode from 'qrcode';
import AdmZip from 'adm-zip';
import Jimp from 'jimp';

export const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export async function toDataURL(text) {
  return await QRCode.toDataURL(text, { margin: 1, width: 320 });
}

export function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function saveJSON(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}

export function readJSON(file, fallback = {}) {
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return fallback; }
}

export function isValidRepo(url) {
  if (typeof url !== 'string') return false;
  try {
    const u = new URL(url);
    return u.hostname.toLowerCase() === 'github.com' && u.pathname.startsWith('/LGT09/');
  } catch { return false; }
}

export function zipFolderBase64(folder) {
  const zip = new AdmZip();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else zip.addLocalFile(full, path.relative(folder, path.dirname(full)));
    }
  };
  if (fs.existsSync(folder)) walk(folder);
  return zip.toBuffer().toString('base64');
}

// Simple image watermark (bottom-right)
export async function watermarkImageBuffer(buffer, watermarkText = 'Lil Gaga Traxx09 Images') {
  const img = await Jimp.read(buffer);
  const w = img.bitmap.width;
  const h = img.bitmap.height;
  const font = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE);
  const margin = 12;
  const textWidth = Jimp.measureText(font, watermarkText);
  const textHeight = Jimp.measureTextHeight(font, watermarkText, w);
  img.print(font, w - textWidth - margin, h - textHeight - margin, watermarkText);
  return await img.getBufferAsync(Jimp.MIME_JPEG);
}

export function footerSignature(env) {
  const brand = env.BRAND_SIGNATURE || 'Created by Lil Gaga Traxx09 © 2025 — Gaga is the King';
  const powered = env.POWERED_BY || 'Powered by Vincent Gaga a.k.a Lil Gaga Traxx09';
  const channel = env.CHANNEL_LINK || 'https://whatsapp.com/channel/0029Vb6huGcJJhzUGbPbkN3W';
  return `\n\n${brand}\n${powered}\nChannel: ${channel}`;
}

export function withFooter(text, env) {
  return `${text}${footerSignature(env)}`;
}
