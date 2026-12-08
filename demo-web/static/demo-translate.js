// Scripted meeting/call translation walkthrough for the public demo.
// It mirrors Jarvis's real overlay flow — ask card, far-side captions with the
// original line above the translation, then two suggested replies per line —
// but every line, timer and "translation" here is a local fixture. No mic, no
// call, no model and no network request are involved.
(() => {
  'use strict';

  const SCRIPTS = {
    'de-en': {
      from: 'German', to: 'English', replyLang: 'German',
      caller: 'Lena Hoffmann', initials: 'LH',
      lines: [
        {
          orig: 'Guten Tag zusammen. Können wir mit der Lieferung anfangen?',
          text: 'Good afternoon everyone. Can we start with the delivery?',
          replies: [
            ['Ja, gerne. Ich habe die Zahlen dabei.', 'Yes, happily. I have the numbers with me.'],
            ['Einen Moment, ich teile zuerst meinen Bildschirm.', 'One moment, I’ll share my screen first.']
          ]
        },
        {
          orig: 'Die letzte Charge kommt erst am Donnerstag an.',
          text: 'The last batch doesn’t arrive until Thursday.',
          replies: [
            ['Das ist später als geplant.', 'That’s later than planned.'],
            ['Wie viele Bestellungen sind davon betroffen?', 'How many orders are affected?']
          ]
        },
        {
          orig: 'Können wir die Lieferung auf nächsten Freitag verschieben?',
          text: 'Can we move the delivery to next Friday?',
          replies: [
            ['Ja, Freitag passt mir gut.', 'Yes, Friday works well for me.'],
            ['Welche Uhrzeit wäre Ihnen recht?', 'What time would suit you?']
          ]
        },
        {
          orig: 'Freitag um zehn wäre machbar.',
          text: 'Friday at ten would work.',
          replies: [
            ['Perfekt, dann trage ich zehn Uhr ein.', 'Perfect, I’ll put ten o’clock down.'],
            ['Ich bestätige das später per E-Mail.', 'I’ll confirm that by email afterwards.']
          ]
        },
        {
          orig: 'Dann machen wir das so. Danke zusammen!',
          text: 'Then let’s do that. Thank you everyone!',
          replies: [
            ['Danke Ihnen auch. Bis Freitag!', 'Thank you too. See you Friday!'],
            ['Ich schicke gleich die Zusammenfassung.', 'I’ll send the summary right away.']
          ]
        }
      ]
    },
    'en-de': {
      from: 'English', to: 'German', replyLang: 'German',
      caller: 'James Carter', initials: 'JC',
      lines: [
        {
          orig: 'Thanks for joining on such short notice.',
          text: 'Danke, dass Sie so kurzfristig teilnehmen.',
          replies: [
            ['Kein Problem, ich war ohnehin online.', 'No problem, I was online anyway.'],
            ['Gerne. Worum geht es genau?', 'Happy to. What exactly is this about?']
          ]
        },
        {
          orig: 'We need to move the demo to Wednesday.',
          text: 'Wir müssen die Demo auf Mittwoch verschieben.',
          replies: [
            ['Mittwoch passt uns gut.', 'Wednesday works well for us.'],
            ['Wie viel Zeit haben wir zur Vorbereitung?', 'How much time do we have to prepare?']
          ]
        },
        {
          orig: 'Can your team make that work?',
          text: 'Kann Ihr Team das schaffen?',
          replies: [
            ['Ja, mit dem Team schaffen wir das.', 'Yes, with the team we’ll manage it.'],
            ['Wir brauchen bis Dienstag die Freigabe.', 'We need sign-off by Tuesday.']
          ]
        },
        {
          orig: 'I’ll send the updated plan tonight.',
          text: 'Ich schicke heute Abend den aktualisierten Plan.',
          replies: [
            ['Danke, ich prüfe ihn morgen früh.', 'Thanks, I’ll review it tomorrow morning.'],
            ['Bitte markieren Sie die offenen Punkte.', 'Please flag the open points.']
          ]
        },
        {
          orig: 'Then let’s lock it in. Talk Wednesday.',
          text: 'Dann halten wir das fest. Bis Mittwoch.',
          replies: [
            ['Bis Mittwoch, vielen Dank!', 'See you Wednesday, thank you!'],
            ['Ich lade die Unterlagen vorher hoch.', 'I’ll upload the documents beforehand.']
          ]
        }
      ]
    },
    'hi-en': {
      from: 'Hindi', to: 'English', replyLang: 'Hindi',
      caller: 'Priya Nair', initials: 'PN',
      lines: [
        {
          orig: 'नमस्ते, क्या सब ठीक है?',
          text: 'Hello, is everything alright?',
          replies: [
            ['हाँ, सब ठीक है।', 'Yes, everything is fine.'],
            ['थोड़ा इंतज़ार कीजिए, मैं अभी आया।', 'Give me a moment, I’m joining now.']
          ]
        },
        {
          orig: 'नया डिज़ाइन कल तक तैयार हो जाएगा।',
          text: 'The new design will be ready by tomorrow.',
          replies: [
            ['बढ़िया, हमें उसकी ज़रूरत है।', 'Great, we need it.'],
            ['क्या हमें कल सुबह दिखा सकते हैं?', 'Can you show it to us tomorrow morning?']
          ]
        },
        {
          orig: 'हम शुक्रवार को क्लाइंट को दिखा सकते हैं।',
          text: 'We can show it to the client on Friday.',
          replies: [
            ['हाँ, शुक्रवार ठीक रहेगा।', 'Yes, Friday will be fine.'],
            ['क्लाइंट का समय क्या है?', 'What time does the client have?']
          ]
        },
        {
          orig: 'क्लाइंट ने अभी जवाब नहीं दिया है।',
          text: 'The client hasn’t replied yet.',
          replies: [
            ['मैं उन्हें एक रिमाइंडर भेजता हूँ।', 'I’ll send them a reminder.'],
            ['हम सोमवार तक इंतज़ार कर सकते हैं।', 'We can wait until Monday.']
          ]
        },
        {
          orig: 'ठीक है, सोमवार को फैसला करते हैं।',
          text: 'Alright, let’s decide on Monday.',
          replies: [
            ['ठीक है, सोमवार को बात करते हैं।', 'Alright, let’s talk on Monday.'],
            ['मैं नोट्स भेज देता हूँ।', 'I’ll send the notes.']
          ]
        }
      ]
    }
  };
  SCRIPTS['auto-en'] = { ...SCRIPTS['de-en'], detect: 'German' };

  const STAGE_MS = { draft1: 700, draft2: 650, final: 750, reply1: 420, reply2: 950, gap: 520 };
  const NEXT = { draft1: 'draft2', draft2: 'final', final: 'reply1', reply1: 'reply2', reply2: 'gap' };

  const $ = id => document.getElementById(id);
  const el = {
    app: $('tr-app'), pair: $('tr-pair'), run: $('tr-run'),
    laptop: $('tr-laptop'), phone: $('tr-phone'),
    winTitle: $('tr-win-title'), meetTime: $('tr-meet-time'),
    askLap: $('tr-ask-lap'), askSubLap: $('tr-ask-sub-lap'),
    capLap: $('tr-cap-lap'), capStatusLap: $('tr-cap-status-lap'), capLinesLap: $('tr-cap-lines-lap'),
    noteLap: $('tr-note-lap'),
    assist: $('tr-assist'), assistState: $('tr-assist-state'), assistBody: $('tr-assist-body'),
    callName: $('tr-call-name'), callAvatar: $('tr-call-avatar'), callState: $('tr-call-state'), callTime: $('tr-call-time'),
    callAccept: $('tr-call-accept'), callbar: $('tr-callbar'),
    askPhone: $('tr-ask-phone'), askSubPhone: $('tr-ask-sub-phone'),
    capPhone: $('tr-cap-phone'), capStatusPhone: $('tr-cap-status-phone'), capLinesPhone: $('tr-cap-lines-phone'),
    sugPhone: $('tr-sug-phone'), sugBody: $('tr-sug-body'), notePhone: $('tr-note-phone')
  };

  let screen = 'laptop';
  let app = el.app.value;
  let pair = el.pair.value;
  let phase = 'idle';           // idle | ask | live | paused | stopped | declined | ended
  let connected = false;
  let callStart = 0;
  let note = '';
  let noteOk = false;
  let line = 0;
  let stage = 'draft1';
  let stageElapsed = 0;
  let generation = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const script = () => SCRIPTS[pair];
  const pairLabel = () => `${script().from} → ${script().to}`;

  const fmt = ms => {
    const total = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  };

  function clearTimers() {
    generation += 1;
    timers.splice(0).forEach(clearTimeout);
  }

  function setNote(text, ok = false) {
    note = text;
    noteOk = ok;
  }

  function reset(fresh = true) {
    clearTimers();
    if (fresh) {
      connected = false;
      callStart = 0;
      line = 0;
      stage = 'draft1';
      stageElapsed = 0;
      setNote('');
    }
    phase = 'idle';
    render();
  }

  function start() {
    reset(false);
    clearTimers();
    phase = 'ask';
    connected = true;
    callStart = Date.now();
    line = 0;
    stage = 'draft1';
    stageElapsed = 0;
    setNote('');
    render();
    const mine = generation;
    later(() => {
      if (generation === mine && phase === 'ask') sayYes();
    }, 1700);
  }

  function sayYes() {
    if (phase !== 'ask') return;
    clearTimers();
    phase = 'live';
    stage = 'draft1';
    stageElapsed = 0;
    line = 0;
    setNote('');
    render();
  }

  function declineTranslation() {
    if (phase !== 'ask') return;
    clearTimers();
    phase = 'declined';
    setNote('Translation is off · the call continues without captions');
    render();
  }

  function declineCall() {
    if (connected) return;
    clearTimers();
    phase = 'declined';
    connected = false;
    callStart = 0;
    setNote('Call declined · nothing was recorded');
    render();
  }

  function stopTranslation() {
    if (phase !== 'live' && phase !== 'paused') return;
    clearTimers();
    phase = 'stopped';
    setNote('Translation stopped · the call is still running');
    render();
  }

  function togglePause() {
    if (phase === 'live') {
      phase = 'paused';
      render();
      return;
    }
    if (phase !== 'paused') return;
    phase = 'live';
    render();
    const mine = generation;
    later(() => { if (generation === mine) render(); }, 120);
  }

  function finish() {
    clearTimers();
    phase = 'ended';
    setNote(`Meeting ended · ${script().lines.length} lines translated · nothing left this tab`, true);
    render();
  }

  function advance() {
    if (phase !== 'live') return;
    if (stage === 'gap') {
      if (line >= script().lines.length - 1) { finish(); return; }
      line += 1;
      stage = 'draft1';
      stageElapsed = 0;
      render();
      return;
    }
    stage = NEXT[stage];
    stageElapsed = 0;
    render();
  }

  // The engine only moves while the walkthrough is live; pausing freezes it
  // without cancelling anything, exactly like pausing the real overlay.
  setInterval(() => {
    if (connected && callStart && phase !== 'ended') {
      const clock = fmt(Date.now() - callStart);
      el.meetTime.textContent = clock;
      if (!el.callTime.hidden) el.callTime.textContent = clock;
    }
    if (phase !== 'live') return;
    stageElapsed += 120;
    if (stageElapsed >= STAGE_MS[stage]) advance();
  }, 120);

  function partial(text, fraction) {
    const at = Math.floor(text.length * fraction);
    const cut = text.lastIndexOf(' ', at);
    return text.slice(0, cut > 8 ? cut : at);
  }

  function visibleLines() {
    const lines = script().lines;
    const start = Math.max(0, line - 2);
    const out = [];
    for (let i = start; i <= line; i += 1) {
      const item = lines[i];
      if (i < line) {
        out.push({ orig: item.orig, text: item.text, final: true });
      } else if (stage === 'draft1') {
        out.push({ orig: item.orig, text: partial(item.text, .55), draft: true });
      } else if (stage === 'draft2') {
        out.push({ orig: item.orig, text: item.text, draft: true });
      } else {
        out.push({ orig: item.orig, text: item.text, final: true });
      }
    }
    return out;
  }

  function renderCaptions(container, statusEl, statusText) {
    container.replaceChildren();
    visibleLines().forEach((item, index, all) => {
      const wrap = document.createElement('div');
      wrap.className = `tr-line${item.draft ? ' draft' : ''}${index === all.length - 1 ? ' new' : ''}`;
      const orig = document.createElement('div');
      orig.className = 'tr-orig';
      orig.textContent = item.orig;
      const text = document.createElement('div');
      text.className = 'tr-text';
      text.textContent = item.text;
      wrap.append(orig, text);
      container.append(wrap);
    });
    statusEl.textContent = statusText;
  }

  function replyButton(phrase, meaning, onCopy) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tr-reply';
    const say = document.createElement('strong');
    say.textContent = phrase;
    const mean = document.createElement('span');
    mean.textContent = meaning;
    button.append(say, mean);
    button.addEventListener('click', () => onCopy(phrase, button));
    return button;
  }

  async function copyReply(text, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      try { document.execCommand('copy'); } catch { /* clipboard unavailable */ }
      area.remove();
    }
    button.classList.add('copied');
    setTimeout(() => button.classList.remove('copied'), 1400);
  }

  function thinking(text) {
    const wrap = document.createElement('div');
    wrap.className = 'tr-thinking';
    const said = document.createElement('span');
    said.textContent = text;
    wrap.append(said);
    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement('i');
      wrap.append(dot);
    }
    return wrap;
  }

  // Which line the suggestions belong to. While the next line is still being
  // drafted, the previous line's replies stay up — the real overlay does not
  // blank the panel between final lines.
  function sugState() {
    const lines = script().lines;
    if (phase === 'ended') return { index: lines.length - 1, count: 2, thinking: '' };
    if (stage === 'draft1' || stage === 'draft2') {
      return line > 0 ? { index: line - 1, count: 2, thinking: '' } : null;
    }
    if (stage === 'final') return { index: line, count: 0, thinking: `Thinking in ${script().replyLang}…` };
    if (stage === 'reply1') return { index: line, count: 1, thinking: 'One more…' };
    return { index: line, count: 2, thinking: '' };
  }

  function renderReplies(container, state) {
    container.replaceChildren();
    if (!state) {
      container.append(thinking('Listening for the first line…'));
      return;
    }
    const item = script().lines[state.index];
    item.replies.slice(0, state.count).forEach(([phrase, meaning]) =>
      container.append(replyButton(phrase, meaning, copyReply)));
    if (state.thinking) container.append(thinking(state.thinking));
  }

  function renderAssistant(suggestion) {
    el.assistBody.replaceChildren();
    if (phase === 'stopped') {
      const stopped = document.createElement('div');
      stopped.className = 'tr-assist-note';
      stopped.textContent = 'Translation stopped. The call is still running — start it again from the meeting card.';
      el.assistBody.append(stopped);
      return;
    }
    const item = script().lines[line];
    const said = document.createElement('div');
    said.className = 'tr-a-line';
    const label = document.createElement('span');
    label.textContent = `They said · ${script().from}`;
    said.append(label, document.createTextNode(item.orig));
    el.assistBody.append(said);

    const sug = document.createElement('div');
    sug.className = 'tr-a-sug';
    renderReplies(sug, suggestion);
    const title = document.createElement('b');
    title.textContent = `You could say · ${script().replyLang}`;
    sug.prepend(title);
    el.assistBody.append(sug);
  }

  function renderPauseButtons() {
    const paused = phase === 'paused';
    document.querySelectorAll('[data-tr-pause]').forEach(button => {
      button.textContent = paused ? '▶' : '⏸';
      button.setAttribute('aria-label', paused ? 'Resume translation' : 'Pause translation');
    });
  }

  function render() {
    const s = script();
    el.winTitle.textContent = `${app} — Weekly delivery sync`;
    el.callName.textContent = s.caller;
    el.callAvatar.textContent = s.initials;
    el.phone.classList.toggle('is-live', connected);
    el.callAccept.hidden = connected || phase === 'declined';
    el.callbar.hidden = !connected || phase === 'ended';
    el.callTime.hidden = !connected;
    el.callTime.textContent = connected && callStart ? fmt(Date.now() - callStart) : '00:00';
    el.callState.textContent = phase === 'ended' ? 'Call ended'
      : !connected && phase === 'declined' ? 'Call declined'
      : connected ? 'Connected' : 'Incoming call';
    if (!connected) el.meetTime.textContent = '12:04';

    const ask = phase === 'ask';
    el.askLap.hidden = !ask;
    el.askSubLap.replaceChildren(
      document.createTextNode(`${app} · ${pairLabel()}`),
      document.createElement('br'),
      document.createTextNode(s.detect
        ? 'Language detected automatically · captions hidden from screen sharing'
        : 'Captions are hidden from screen sharing')
    );
    el.askPhone.hidden = !ask;
    el.askSubPhone.textContent = `${pairLabel()} · on this phone`;

    const captions = phase === 'live' || phase === 'paused' || phase === 'ended';
    const suggestions = sugState();
    el.capLap.hidden = !captions;
    el.capPhone.hidden = !captions;
    el.assist.hidden = !(phase === 'live' || phase === 'paused' || phase === 'ended' || phase === 'stopped');
    el.sugPhone.hidden = !(captions && suggestions);

    const status = phase === 'paused' ? `Paused · ${pairLabel()}`
      : phase === 'ended' ? `Meeting ended · ${s.lines.length} lines translated`
      : `Listening to ${app} · ${pairLabel()}${s.detect ? ' (detected)' : ''}`;
    if (captions) {
      renderCaptions(el.capLinesLap, el.capStatusLap, status);
      renderCaptions(el.capLinesPhone, el.capStatusPhone,
        phase === 'paused' ? `Paused · ${pairLabel()}`
          : phase === 'ended' ? 'Call ended'
          : pairLabel());
    }

    if (!el.assist.hidden) {
      el.assistState.textContent = phase === 'paused' ? 'Paused · resume when you are ready'
        : phase === 'ended' ? `Meeting ended · ${s.lines.length} suggestions kept`
        : phase === 'stopped' ? 'Not translating · the call is still running'
        : 'Live · suggestions after each line';
      renderAssistant(suggestions);
    }

    if (el.sugPhone.hidden === false) renderReplies(el.sugBody, suggestions);

    [el.noteLap, el.notePhone].forEach(node => {
      node.hidden = !note;
      node.classList.toggle('is-ok', noteOk);
      node.textContent = note;
    });

    if (phase === 'idle') {
      el.run.innerHTML = 'Start translating <span aria-hidden="true">▶</span>';
    } else if (phase === 'ask' || phase === 'live' || phase === 'paused') {
      el.run.textContent = 'Restart ▷';
    } else if (phase === 'declined') {
      el.run.textContent = 'Try again ↻';
    } else {
      el.run.textContent = 'Replay the translation ↻';
    }

    el.laptop.hidden = screen !== 'laptop';
    el.phone.hidden = screen !== 'phone';
    renderPauseButtons();
  }

  document.querySelectorAll('[data-tr-screen]').forEach(button => {
    button.addEventListener('click', () => {
      screen = button.dataset.trScreen;
      document.querySelectorAll('[data-tr-screen]').forEach(tab => {
        const active = tab === button;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-pressed', String(active));
      });
      render();
    });
  });

  document.querySelectorAll('[data-tr-yes]').forEach(button => button.addEventListener('click', sayYes));
  document.querySelectorAll('[data-tr-no]').forEach(button => button.addEventListener('click', declineTranslation));
  document.querySelectorAll('[data-tr-accept]').forEach(button => button.addEventListener('click', start));
  document.querySelectorAll('[data-tr-decline]').forEach(button => button.addEventListener('click', declineCall));
  document.querySelectorAll('[data-tr-pause]').forEach(button => button.addEventListener('click', togglePause));
  document.querySelectorAll('[data-tr-stop]').forEach(button => button.addEventListener('click', stopTranslation));
  el.run.addEventListener('click', start);

  el.app.addEventListener('change', () => {
    app = el.app.value;
    if (phase !== 'idle') reset();
    else render();
  });
  el.pair.addEventListener('change', () => {
    pair = el.pair.value;
    reset();
  });

  render();
})();
