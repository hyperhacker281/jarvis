/* Public demo-only interaction bindings.
   The production client is intentionally kept intact underneath; this file
   narrows it to a single, safe, deterministic walkthrough. */
(() => {
  const $ = s => document.querySelector(s);
  const cards = $('#cards');
  const results = $('#results');
  const state = $('#state');
  const say = $('#say');
  const heard = $('#heard');

  // No wake-word / hands-free control in the public demo.
  $('#hands').hidden = true;
  $('#hands').style.display = 'none';
  $('#q').placeholder = 'Type a command…  e.g. “server status”';

  // A single focused response area: each new command replaces the previous turn,
  // so repeated clicks can never stack duplicate cards.
  const baseAsk = window.ask;
  let inFlight = null;
  window.ask = function (text) {
    if (inFlight) return inFlight;
    inFlight = askOnce(text).finally(() => { inFlight = null; });
    return inFlight;
  };
  async function askOnce(text) {
    // Cancel live timer cards before replacing the panel.
    cards.querySelectorAll('[data-x]').forEach(b => b.click());
    cards.replaceChildren();
    state.textContent = 'Thinking…';
    try {
      await baseAsk.call(this, text);
    } finally {
      if (/^thinking/i.test(state.textContent)) state.textContent = 'Ready for another command';
      if (!cards.children.length) {
        const note = document.createElement('div');
        note.className = 'card';
        note.innerHTML = '<h2>Privacy boundary</h2><div class="row"><span class="dot bad"></span><div class="n"><div class="t">Private integration unavailable</div><div class="s">This isolated build cannot read mail, contacts, devices, locations, accounts or vault entries.</div></div></div>';
        cards.appendChild(note);
        say.textContent = say.textContent || 'That integration is intentionally excluded from the public demo.';
      }
      if (window.matchMedia('(max-width: 980px)').matches) {
        results.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // The production client prepends newest cards. Append instead, so multi-card
  // answers (briefing + schedule) keep their intended reading order.
  const baseAddCard = window.addCard;
  // A formatted sample document, with a real local download. No model or recruiter
  // contact is implied: the values are fixed synthetic fixtures.
  window.JarvisResume = {
    html(r) {
      const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const experience = r.experience.map(job => `<section><h3>${esc(job.role)} · ${esc(job.company)}</h3><p>${esc(job.dates)}</p><ul>${job.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul></section>`).join('');
      return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(r.candidate)} · synthetic resume</title><style>body{max-width:760px;margin:40px auto;padding:0 28px;font:15px/1.6 Arial,sans-serif;color:#203142}h1{font-size:36px;margin:0 0 5px}h2{font-size:14px;border-bottom:2px solid #16364b;padding-bottom:6px;margin-top:28px}h3{font-size:15px;margin:18px 0 0}h3+p{color:#657b8e;margin:2px 0}header p{color:#637789;margin:3px 0}li{margin:5px 0}.note{border-left:3px solid #2e97a9;padding:10px 14px;margin-top:20px;font-size:12px;color:#506576}@media print{body{margin:20px auto;font-size:12px}h1{font-size:28px}h2{margin-top:18px}section{break-inside:avoid}}</style></head><body><header><h1>${esc(r.candidate)}</h1><p>${esc(r.role)} · synthetic profile</p><p>${esc(r.email)} · ${esc(r.location)}</p></header><h2>Profile</h2><p>${esc(r.summary)}</p><h2>Core skills</h2><p>${r.skills.map(esc).join(' · ')}</p><h2>Experience</h2>${experience}<h2>Projects</h2><ul>${r.projects.map(p => `<li>${esc(p)}</li>`).join('')}</ul><div class="note">Synthetic Jarvis demo document for ${esc(r.company)}. This is not a real employment history, job application or AI-generated assessment. Use the browser's Print command to save a PDF.</div></body></html>`;
    },
    download() {
      const data = window.JarvisDemoResume;
      if (!data) return;
      const url = URL.createObjectURL(new Blob([window.JarvisResume.html(data)], {type:'text/html;charset=utf-8'}));
      const a = document.createElement('a');
      a.href = url; a.download = 'alex-morgan-synthetic-resume.html';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say.textContent = 'Downloaded an editable HTML résumé. Open it and choose Print to save a PDF.';
    }
  };
  function resumeCard(r) {
    const el = document.createElement('article'); el.className = 'card resume-card';
    const head = document.createElement('div'); head.className = 'resume-card-head';
    const title = document.createElement('h2'); title.textContent = 'Résumé generated'; head.appendChild(title);
    const tag = document.createElement('span'); tag.textContent = 'editable · local'; head.appendChild(tag); el.appendChild(head);
    const name = document.createElement('div'); name.className = 'resume-card-name'; name.textContent = r.candidate; el.appendChild(name);
    const role = document.createElement('div'); role.className = 'resume-card-role'; role.textContent = `${r.role} · ${r.company}`; el.appendChild(role);
    const match = document.createElement('div'); match.className = 'resume-match'; match.textContent = r.match; el.appendChild(match);
    const dl = document.createElement('dl');
    [['Profile',r.summary],['Role keywords',r.roleKeywords.join(' · ')],['Latest example role',`${r.experience[0].role}, ${r.experience[0].company} (${r.experience[0].dates})\n${r.experience[0].bullets[0]}`],['Projects',r.projects.join('\n')]].forEach(([label,value]) => {
      const dt = document.createElement('dt'); dt.textContent = label;
      const dd = document.createElement('dd'); dd.textContent = value; dd.style.whiteSpace = 'pre-line'; dl.append(dt,dd);
    }); el.appendChild(dl);
    const button = document.createElement('button'); button.className = 'resume-download'; button.textContent = 'Download résumé HTML ↓'; button.onclick = window.JarvisResume.download; el.appendChild(button);
    const note = document.createElement('p'); note.className = 'resume-card-note'; note.textContent = 'Synthetic employment history. Open the HTML file and choose Print → Save as PDF.'; el.appendChild(note);
    return el;
  }
  window.addCard = function (card) {
    if (card.type === 'resume' && card.resume) { cards.appendChild(resumeCard(card.resume)); return; }
    baseAddCard.call(this, card);
    const newest = cards.firstElementChild;
    if (newest) cards.appendChild(newest);
  };

  // Suggested commands are static markup in index.html.
  document.querySelectorAll('[data-command]').forEach(button => {
    button.addEventListener('click', () => ask(button.dataset.command));
  });

  // The reactor opens a guided example without touching a microphone.
  const orb = $('#orb');
  const guided = () => ask('good morning');
  orb.addEventListener('click', guided);
  orb.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); guided(); }
  });

  // Replace the production settings panel with a self-contained explainer.
  const about = $('#about');
  $('#gear').onclick = () => {
    if (typeof about.showModal === 'function') about.showModal();
    else about.setAttribute('open', '');
  };
  $('#close-about').onclick = () => about.close();
  about.addEventListener('click', event => {
    if (event.target === about) about.close();
  });

  // Keep the transcript region quiet until the first command.
  heard.textContent = '';
  say.textContent = '';
})();
