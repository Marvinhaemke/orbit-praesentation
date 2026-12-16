'use strict';

// Die eingebettete Offline-Fassung benötigt weder Netzwerk noch Server.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  const button = $('live');
  const label = button.querySelector('span');
  const notice = $('notice');
  const skipKey = 'orbit:local-session';
  let state = { session: null, revision: 0 };
  let skipped = null;
  let disconnected = false;
  let writing = false;
  let pending = null;
  let watcher, timer, messageTimer;
  let idleSince = Date.now();
  try { skipped = sessionStorage.getItem(skipKey); } catch {}

  const joined = () => Boolean(state.session && state.session !== skipped);
  const showingDialog = () => panel.open && panel.classList.contains('collab');
  function announce(text) {
    clearTimeout(messageTimer);
    notice.textContent = text;
    notice.hidden = false;
    messageTimer = setTimeout(() => { notice.hidden = true; }, 4000);
  }
  function status() {
    const active = joined();
    const warning = active && disconnected;
    const mode = warning ? 'lost' : active ? 'on' : state.session ? 'paused' : 'off';
    const title = {
      off: 'Gemeinsam präsentieren', on: 'Live · Alle können steuern',
      paused: 'Wieder gemeinsam präsentieren', lost: 'Verbindung unterbrochen'
    }[mode];
    button.dataset.mode = mode;
    button.title = title;
    button.setAttribute('aria-label', title);
    label.textContent = { off: 'Gemeinsam', on: 'Live', paused: 'Beitreten', lost: 'Getrennt' }[mode];
  }
  function follow(yes) {
    skipped = yes ? null : state.session;
    try {
      if (yes) sessionStorage.removeItem(skipKey);
      else sessionStorage.setItem(skipKey, skipped);
    } catch {}
    status();
  }
  function receive(next, force = false) {
    // Nach einer Pause darf auch eine inzwischen abgelaufene Sitzung verschwinden.
    // Sonst weder den Stand zurücksetzen noch eine beendete Sitzung neu öffnen.
    const expires = state.expires ?? (state.revision / 1000 + 30 * 60 * 1000);
    if (next.revision < state.revision && (next.session || Date.now() < expires)) return;
    const wasLive = joined();
    const changed = state.session !== next.session;
    const refresh = force || disconnected || next.revision !== state.revision;
    disconnected = false;
    state = next;
    if (changed) idleSince = Date.now();
    status();
    if (joined() && refresh) applyPresentation(state);
    if (changed && joined()) announce('Live · Alle können mitsteuern');
    if (wasLive && !state.session) announce('Gemeinsame Präsentation beendet');
    if (showingDialog() && (changed || force)) dialog();
  }
  function unavailable() {
    disconnected = true;
    status();
    if (showingDialog()) dialog();
  }

  function dialog() {
    const fragment = document.createDocumentFragment();
    const paragraph = text => {
      const p = document.createElement('p');
      p.textContent = text;
      fragment.append(p);
    };
    const actions = document.createElement('div');
    actions.className = 'live-actions';
    function action(text, style, handler) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = style;
      el.textContent = text;
      el.onclick = handler;
      el.disabled = writing;
      actions.append(el);
    }
    let heading = 'Gemeinsam präsentieren';
    if (disconnected) {
      heading = 'Verbindung unterbrochen';
      paragraph('Du kannst lokal weiterblättern. Sobald die Verbindung steht, erscheint wieder die gemeinsame Folie.');
      action('Erneut verbinden', 'primary', () => schedule(0));
    } else if (!state.session) {
      paragraph('Wer die Website geöffnet hat, nimmt automatisch teil und kann mitsteuern. Das gilt auch für alle, die später dazukommen.');
      paragraph('Ihr teilt die Folie, die Bildauswahl und den Bildzoom. Notizen und Vollbild bleiben auf deinem Gerät.');
      action('Gemeinsam starten', 'primary', () => send('start'));
      action('Abbrechen', 'secondary', dismiss);
    } else if (joined()) {
      heading = 'Ihr präsentiert gemeinsam';
      paragraph('Jeder mit dem Link kann die Präsentation steuern. Notizen und Vollbild bleiben auf dem eigenen Gerät.');
      action('Link kopieren', 'primary', async () => {
        const url = location.origin + location.pathname;
        try {
          await navigator.clipboard.writeText(url);
          if (showingDialog()) actions.firstChild.textContent = 'Link kopiert';
        } catch { if (showingDialog()) actions.firstChild.textContent = url; }
      });
      action('Nur für mich verlassen', 'secondary', () => {
        follow(false);
        dismiss();
        announce('Du blätterst jetzt nur für dich');
        schedule(0);
      });
      action('Für alle beenden', 'end-live', () => send('end'));
    } else {
      heading = 'Gemeinsam weiterpräsentieren';
      paragraph('Du blätterst gerade nur für dich. Beim Beitritt wechselst du zur aktuellen Folie der Gruppe und kannst wieder mitsteuern.');
      action('Wieder beitreten', 'primary', () => {
        follow(true);
        dismiss();
        applyPresentation(state);
        schedule(0);
      });
    }
    fragment.append(actions);
    const hint = document.createElement('small');
    hint.textContent = 'Die Sitzung endet nach 30 Minuten ohne gemeinsame Aktion.';
    fragment.append(hint);
    openPanel('collab', heading, fragment);
  }

  async function request(data, controller) {
    const deadline = setTimeout(() => controller.abort(), data ? 8000 : 18000);
    try {
      const after = !data && joined() && !disconnected ? '?after=' + state.revision : '';
      const response = await fetch('/api/live' + after, {
        method: data ? 'POST' : 'GET', cache: 'no-store', signal: controller.signal,
        headers: data ? { 'Content-Type': 'application/json' } : {},
        body: data ? JSON.stringify(data) : undefined
      });
      if (!response.ok && response.status !== 409) throw new Error('Live-Modus nicht verfügbar');
      const snapshot = await response.json();
      return { snapshot, conflict: response.status === 409 };
    } finally { clearTimeout(deadline); }
  }

  function cancelWatch() {
    clearTimeout(timer);
    watcher?.abort();
    watcher = null;
  }
  function schedule(ms) {
    cancelWatch();
    if (!writing && !document.hidden) timer = setTimeout(watch, ms);
  }
  async function watch() {
    const controller = watcher = new AbortController();
    try {
      const { snapshot } = await request(null, controller);
      if (controller !== watcher) return;
      const recover = disconnected;
      receive(snapshot, recover);
    } catch {
      if (controller !== watcher) return;
      unavailable();
    }
    // Nur sichtbare Fenster hören zu. Inaktive Präsentationen seltener prüfen.
    const idleDelay = Date.now() - idleSince < 120000 ? 3500 : 10000;
    schedule(disconnected ? 5000 : joined() ? 50 : idleDelay);
  }

  // Schnelle lokale Schritte zusammenfassen. Niemals eine veraltete Antwort
  // über die nächste lokale Eingabe legen oder empfangene Schritte zurücksenden.
  async function send(action) {
    if (writing) return;
    writing = true;
    cancelWatch();
    if (showingDialog()) body.querySelectorAll('button').forEach(el => { el.disabled = true; });
    try {
      do {
        const data = { action, session: state.session, revision: state.revision };
        if (action !== 'end') Object.assign(data, pending || presentState());
        pending = null;
        let { snapshot, conflict } = await request(data, new AbortController());
        if (conflict && snapshot.revision < state.revision) {
          ({ snapshot, conflict } = await request(data, new AbortController()));
          if (snapshot.revision < state.revision) throw new Error('Veraltete Version');
        }
        if (conflict || !snapshot.session) pending = null;
        if (action !== 'set' && showingDialog()) dismiss();
        if (action === 'start') follow(true);
        if (pending) state = snapshot;
        else receive(snapshot, conflict);
        action = 'set';
      } while (pending);
    } catch {
      pending = null;
      unavailable();
      announce('Keine Verbindung zur gemeinsamen Präsentation');
    } finally {
      writing = false;
      if (showingDialog()) dialog();
      schedule(disconnected ? 3000 : 0);
    }
  }

  publish = () => {
    if (!joined() || disconnected) return;
    pending = presentState();
    if (!writing) send('set');
  };
  panel.addEventListener('close', () => {
    if (!panel.open && joined() && state.zoom && !writing && !disconnected) showZoom();
  });
  button.hidden = false;
  button.onclick = dialog;
  status();
  document.addEventListener('visibilitychange', () => schedule(0));
  window.addEventListener('pageshow', () => schedule(0));
  window.addEventListener('pagehide', cancelWatch);
  window.addEventListener('online', () => schedule(0));
  window.addEventListener('offline', () => { cancelWatch(); unavailable(); });
  schedule(0);
}
