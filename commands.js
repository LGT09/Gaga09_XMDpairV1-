
import { aiChat, dalleImage, veo3Video, fetchFromUrl } from '../apiHandler.js';
import { withFooter } from '../utils.js';

/**
 * Command registry
 * Each handler returns an object: { text?, media? }
 * media: { buffer, mimetype, fileName, caption? }
 */

const ABOUT_TEXT = `Best Ai service offered by Traxxion09 tech founded by Gaga — copyright ©️ 2025`;

export function normalize(body = '') {
  return (body || '').trim();
}

function match(cmd, text) {
  // works with or without dot-prefix, case-insensitive
  return new RegExp(`^(\.|)${cmd}(\s|$)`, 'i').test(text);
}

export async function routeCommand({ text, sender, env }) {
  const t = normalize(text);

  // Info / basic
  if (match('menu|help|listmenu', t)) {
    const reply = `▧ ᴄʀᴇᴀᴛᴏʀ : Lil Gaga (🇿🇼)\n▧ ᴍᴏᴅᴇ : public\n▧ ᴘʀᴇғɪx : .\n▧ ʀᴀᴍ : 367.40MB / 63254MB\n▧ ᴠᴇʀsɪᴏɴ : 4.2.0\n\n▧ ᴄᴏᴍᴍᴀɴᴅs : 395`;
    return { text: withFooter(reply, env) };
  }

  if (match('about', t)) return { text: withFooter(ABOUT_TEXT, env) };
  if (match('alive|ping|ping2|ping3|status|version|system|botinfo', t)) {
    const reply = `Gaga09 XMD online ✔\nUptime is healthy.`;
    return { text: withFooter(reply, env) };
  }

  if (match('pair|pair2|pairqr|getsession|setsession', t)) {
    const reply = `Open the dashboard and use the QR/Session tools: / (web UI).`;
    return { text: withFooter(reply, env) };
  }

  // Owner / admin (safe minimal versions)
  if (match('broadcast', t)) {
    const msg = t.replace(/^(\.|)broadcast\s*/i, '').trim() || 'Broadcast (no content)';
    const reply = `Broadcast scheduled: ${msg}\n(Owner-only; see dashboard).`;
    return { text: withFooter(reply, env) };
  }

  if (match('msg', t)) {
    const parts = t.split(/\s+/);
    const number = parts[1] || 'unknown';
    const msg = parts.slice(2).join(' ') || '(no message)';
    return { text: withFooter(`Will DM ${number}: ${msg} (Owner-only; see dashboard).`, env) };
  }

  // AI & tools
  if (match('ai|gpt|chatgpt|gemini|metaai|bard', t)) {
    const prompt = t.replace(/^(\.|)(ai|gpt|chatgpt|gemini|metaai|bard)\s*/i, '');
    return { text: await aiChat(prompt || 'Hello', env) };
  }

  if (match('dalle', t)) {
    const prompt = t.replace(/^(\.|)dalle\s*/i, '');
    const r = await dalleImage(prompt || 'Lil Gaga style', env);
    return { text: r.caption };
  }

  if (match('veo3', t)) {
    const prompt = t.replace(/^(\.|)veo3\s*/i, '');
    return { text: await veo3Video(prompt || 'sample scene', env) };
  }

  if (match('calc', t)) {
    try {
      const expr = t.replace(/^(\.|)calc\s*/i, '');
      // safe eval: numbers and operators only
      if (!/^[-+*/().%\d\s]+$/.test(expr)) throw new Error('Invalid expression');
      // eslint-disable-next-line no-new-func
      const res = Function(`"use strict"; return (${expr})`)();
      return { text: withFooter(`${expr} = ${res}`, env) };
    } catch (e) {
      return { text: withFooter(`Calc error: ${e.message}`, env) };
    }
  }

  if (match('fetch', t)) {
    const url = t.replace(/^(\.|)fetch\s*/i, '');
    return { text: await fetchFromUrl(url, env) };
  }

  // Defaults
  if (/hi|hello|hey|moro|hie/i.test(t)) {
    return { text: withFooter(`Hello! I'm Gaga09 XMD. Type .menu to explore.`, env) };
  }

  // Trash talk mode trigger (fun only)
  if (/trash|noob|loser/i.test(t)) {
    return { text: withFooter(`Whoa there 😎—Gaga09 XMD sees all. Be nice or be muted.`, env) };
  }

  return { text: withFooter(`Unknown command. Try .menu or .help`, env) };
}
