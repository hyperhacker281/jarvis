// A phone/laptop view of the same local résumé command. Replaying cancels only
// this illustration's timers; the original chat owns the response area.
(() => {
  const stage = document.getElementById('device-stage');
  const run = document.getElementById('device-run');
  const preview = document.getElementById('device-resume');
  const steps = [...document.querySelectorAll('#device-steps li')];
  let device = 'laptop';
  let generation = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function reset() {
    generation += 1;
    timers.splice(0).forEach(clearTimeout);
    preview.hidden = true;
    stage.classList.remove('is-generated');
    steps.forEach(step => step.classList.remove('active', 'done'));
    run.disabled = false;
    run.textContent = `Run on ${device} ▶`;
  }

  function play() {
    reset();
    const mine = generation;
    run.disabled = true;
    run.textContent = 'Jarvis is working…';
    steps[0].classList.add('active');
    steps.slice(1).forEach((step, index) => later(() => {
      if (generation !== mine) return;
      steps[index].classList.replace('active', 'done');
      step.classList.add('active');
    }, 650 * (index + 1)));
    later(async () => {
      if (generation !== mine) return;
      steps[2].classList.replace('active', 'done');
      preview.hidden = false;
      stage.classList.add('is-generated');
      preview.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block:'nearest'});
      await window.ask('create resume for this job');
      if (generation !== mine) return;
      run.disabled = false;
      run.textContent = 'Replay the hand-off ↻';
    }, 2050);
  }

  document.getElementById('device-download').onclick = () => window.JarvisResume.download();
  document.querySelectorAll('[data-screen]').forEach(button => button.addEventListener('click', () => {
    device = button.dataset.screen;
    stage.classList.toggle('is-phone', device === 'phone');
    document.querySelectorAll('[data-screen]').forEach(tab => {
      const active = tab === button;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    reset();
  }));
  run.addEventListener('click', play);
})();
