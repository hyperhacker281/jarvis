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
  window.ask = async function (text) {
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
  window.addCard = function (card) {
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
