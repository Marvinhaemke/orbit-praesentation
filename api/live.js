import { getCache } from '@vercel/functions';
import { randomUUID, randomInt } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';

// Ein gemeinsamer, flüchtiger Raum pro Präsentation. Alle Anfragen laufen in fra1.
// Der Zeiger und die Folien sind getrennt: verspätete Änderungen einer beendeten
// Sitzung können dadurch keine neue Sitzung überschreiben oder neu starten.
const cache = getCache({ namespace: 'orbit-praesentation:live:v2' });
const room = 'active';
const idle = { session: null, revision: 0 };
const lifetime = 30 * 60;
const imageSlides = [9, 10, 12, 13];
const reply = (state, status = 200) => Response.json(state, {
  status, headers: { 'Cache-Control': 'private, no-store' }
});

// Einzelne Cache-Replikate können für kurze Zeit noch den Vorgänger liefern.
// Versionen werden nur auf dem Server vergeben, auch beim Beenden.
const version = previous => Math.max(previous + 1, Date.now() * 1000 + randomInt(1000));

async function read() {
  const first = await cache.get(room);
  if (!first?.session) return first || idle;
  const state = await cache.get(first.session) || first;
  return state.expires > Date.now() ? state : { session: null, revision: state.revision + 1 };
}

function valid({ slide, views, zoom }) {
  return Number.isInteger(slide) && slide >= 1 && slide <= 15 &&
    Array.isArray(views) && views.length === imageSlides.length &&
    views.every(n => Number.isInteger(n) && n >= 0 && n < 3) &&
    typeof zoom === 'boolean' && (!zoom || imageSlides.includes(slide));
}

async function change(request) {
  const origin = request.headers.get('origin');
  const site = request.headers.get('sec-fetch-site');
  if ((origin && !['https://', 'http://'].some(scheme => origin === scheme + request.headers.get('host'))) ||
      (site && site !== 'same-origin')) return reply(idle, 403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return reply(idle, 415);
  }
  if (Number(request.headers.get('content-length')) > 1024) return reply(idle, 413);
  const input = await request.json().catch(() => null);
  if (!['start', 'set', 'end'].includes(input?.action) ||
      (input.action !== 'end' && !valid(input))) return reply(idle, 400);

  let state = await read();
  // Bei einer schnellen Eingabefolge kann der Client bereits die Quittung
  // für eine Version haben, die dieser Server noch nicht sieht.
  for (let i = 0; i < 4 && input.revision > state.revision; i++) {
    await delay(65 * (i + 1));
    state = await read();
  }
  if (input.revision > state.revision) return reply(state, 409);
  if (input.action === 'start') {
    if (state.session) return reply(state); // Ein zweiter Start tritt nur bei.
  } else if (!state.session || input.session !== state.session) {
    return reply(state, 409);
  }
  if (input.action === 'end') {
    const ended = { session: null, revision: version(state.revision) };
    await cache.set(room, ended, { ttl: lifetime, name: 'Sitzung' });
    return reply(ended);
  }
  if (input.action === 'set' && input.revision !== state.revision) {
    return reply(state, 409);
  }

  const { slide, views, zoom } = input;
  const session = state.session || randomUUID();
  const next = {
    session, revision: version(state.revision), slide, views, zoom,
    expires: Date.now() + lifetime * 1000
  };
  if (!state.session) await cache.set(room, next, { ttl: 86400, name: 'Sitzung' });
  else await cache.set(session, next, { ttl: lifetime + 60, name: 'Folie' });
  return reply(next);
}

export default {
  async fetch(request) {
    try {
      if (request.method === 'POST') return await change(request);
      if (request.method !== 'GET') return reply(idle, 405);
      const after = Number(new URL(request.url).searchParams.get('after'));
      const until = Date.now() + 2300;
      let state = await read();
      // Nur aktive Geräte warten auf eine Änderung. Ohne Sitzung sofort antworten.
      while (after && state.revision <= after && Date.now() < until) {
        await delay(280, null, { signal: request.signal });
        state = await read();
      }
      return reply(state);
    } catch (error) {
      if (error.name === 'AbortError') return new Response(null, { status: 204 });
      return reply({ error: 'Sitzung nicht erreichbar' }, 503);
    }
  }
};
