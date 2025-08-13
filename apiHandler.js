
/**
 * Stubs for AI & media providers. Wire your real API keys in .env
 * Each function returns a safe placeholder response with your brand footer.
 */
import fetch from 'node-fetch';
import { withFooter } from './utils.js';

export async function aiChat(prompt, env) {
  const txt = `AI placeholder response for: "${prompt}". Add your provider keys in .env to enable real replies.`;
  return withFooter(txt, env);
}

export async function dalleImage(prompt, env) {
  return {
    caption: withFooter(`Generated image for: "${prompt}" (placeholder).`, env),
    buffer: null // fill with real buffer when wired
  };
}

export async function veo3Video(prompt, env) {
  const txt = `Video generation queued for: "${prompt}" (placeholder).`;
  return withFooter(txt, env);
}

// Example: media fetcher placeholder
export async function fetchFromUrl(url, env) {
  const txt = `Attempting to fetch media from: ${url}. This endpoint is a placeholder to keep things ToS-compliant.`;
  return withFooter(txt, env);
}
