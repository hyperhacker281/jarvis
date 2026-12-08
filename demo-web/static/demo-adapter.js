/* Public Jarvis demo: deterministic, isolated fixtures; no real assistant or account access. */
(() => {
  const realFetch = window.fetch.bind(window);
  // Deterministic demo defaults: no microphone follow-up, no wake word, no
  // restored timers from an earlier visit. Voice stays opt-out and is persisted.
  try {
    localStorage.setItem('jarvis.convo', 'false');
    localStorage.setItem('jarvis.hands', 'false');
    if (localStorage.getItem('jarvis.voice') === null) localStorage.setItem('jarvis.voice', 'true');
    localStorage.removeItem('jarvis.timers');
  } catch { }
  const SONGS = [
    { id: 'synthetic-signal', title: 'Synthetic Signal', artist: 'Demo Composer', album: 'Generated Examples', albumId: 'example-cover' },
    { id: 'synthetic-rhythm', title: 'Synthetic Rhythm', artist: 'Demo Ensemble', album: 'Generated Examples', albumId: 'example-cover' }
  ];
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: {'Content-Type':'application/json'} });
  const base = { via: 'local demo', skill: 'demo' };
  function answer(text) {
    const q = text.toLowerCase().trim();
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const RESUME = {
    candidate: 'Alex Morgan',
    role: 'Senior Frontend Engineer',
    company: 'Example Product Studio',
    email: 'alex.morgan@example.org',
    location: 'Example city · open to remote',
    summary: 'Frontend engineer with six years of experience turning complex product workflows into accessible, responsive interfaces. Comfortable owning design systems, browser APIs and measurable performance improvements across React and TypeScript applications.',
    roleKeywords: ['React', 'TypeScript', 'accessibility', 'performance', 'testing'],
    skills: ['React', 'TypeScript', 'WebSocket protocols', 'WebCrypto', 'Playwright', 'Design systems', 'WCAG accessibility'],
    experience: [
      { role: 'Senior Frontend Engineer', company: 'Example Interfaces', dates: '2023 — present', bullets: [
        'Led a shared component system used by four product teams, reducing duplicated interface code by 38% in the sample case study.',
        'Improved interaction latency by 31% through rendering profiling and explicit state ownership, then protected the work with browser tests.'
      ] },
      { role: 'Frontend Engineer', company: 'Sample Applications', dates: '2020 — 2023', bullets: [
        'Built responsive, keyboard-accessible dashboards for high-volume operational workflows.',
        'Introduced deterministic fixtures and Playwright smoke checks across the core customer journey.'
      ] }
    ],
    projects: ['Offline-first service console · local speech UI and live system-health cards', 'Cross-device clipboard · browser vault and four-device sync interactions'],
    match: 'Mapped 5 job requirements to concrete examples. No employment claim or reference check is implied.'
  };
  window.JarvisDemoResume = RESUME;
    if (/resume|résumé|\bcv\b|cover letter|job application/.test(q)) {
      return {...base, say:'Created a sample résumé for the example role. The fictitious profile, role match and download are generated in this tab—no model or job site is contacted.',
        cards:[{type:'list',title:'Resume workflow',items:[
          {title:'1 · Read the profile',sub:'Synthetic experience, projects and skills'},
          {title:'2 · Match the role',sub:'Five example requirements mapped to evidence'},
          {title:'3 · Produce a document',sub:'Editable HTML that can be printed to PDF'}
        ]},{type:'resume',resume:RESUME}], resume:RESUME};
    }
    if (/help|what can you|features|capabilities/.test(q)) {
      return {...base, say:'This is an isolated demonstration of Jarvis’s conversation and integration patterns. Choose a suggested command or try a timer.',
        cards:[{type:'help',groups:{
          'Conversation':[
            {help:'Typed prompts and deterministic replies',example:'server status'},
            {help:'A guided example from the reactor',example:'good morning'}],
          'System awareness':[
            {help:'Structured service-health cards',example:'server health'},
            {help:'Timers that run only in this tab',example:'set a timer for 15 seconds'}],
          'Documents':[
            {help:'An editable résumé built from fictitious profile and job data',example:'create resume for this job'}],
          'Media':[
            {help:'A generated audio sample with a local player',example:'play a sample song'},
            {help:'A synthetic listening history',example:'what did I listen to'}],
          'Privacy & trust':[
            {help:'The real application keeps speech processing offline'},
            {help:'This demo never receives a microphone or an account'}]}}]};
    }
    if (/server|health|apps|status|working/.test(q)) {
      return {...base,say:'Here is a synthetic health overview—not a live report from my server.',
        cards:[{type:'status',title:'Illustrative self-hosted system',rows:[{name:'Example web application',ok:true,sub:'Locally simulated · 99.95% sample uptime'},{name:'Example background worker',ok:true,sub:'Simulated queue · no pending jobs'},{name:'Example database',ok:true,sub:'Synthetic records only'},{name:'Example object storage',ok:true,sub:'4.8 GB free of 20 GB'}]}]};
    }
    if (/morning|brief|calendar|schedule|remind/.test(q)) {
      return {...base,say:'A sample briefing with entirely fictional appointments and metrics.',
        cards:[{type:'stats',title:'Good morning · demo briefing',tiles:[{label:'Example city',value:'12°C'},{label:'Appointments',value:'2'},{label:'Sample jobs',value:'1'}]},{type:'list',title:'Today · fictional schedule',items:[{title:'Architecture review',sub:'10:00 · Example room'},{title:'Prototype walkthrough',sub:'15:30 · Demo desk'}]}]};
    }
    if (/play|song|music|top song|listening/.test(q)) {
      return {...base,say:'Starting a tiny generated audio example. These are not real listening habits or licensed recordings.',
        cards:[{type:'list',title:'Sample listening history',items:[{title:'Synthetic Signal',sub:'Generated audio · no real playback history'},{title:'Synthetic Rhythm',sub:'Generated audio · demonstration only'}]}],
        player:{cmd:'play',songs:SONGS,label:'Generated Examples'}};
    }
    const match=q.match(/(?:timer|remind me)(?:.*?)(\d+)\s*(second|minute)/);
    if (match) {
      const seconds=Math.min(+match[1]*(match[2]==='minute'?60:1),1800);
      return {...base,say:`Setting a demo timer for ${match[1]} ${match[2]}${match[1]==='1'?'':'s'}. It runs only in this browser.`,cards:[{type:'timer',label:'Example timer',seconds}]};
    }
    if (/call|contact|mail|message|vault|password|device|location|translate/.test(q)) {
      return {...base,say:'Real accounts, devices, messages, locations and credentials are intentionally excluded from this public demo. The source branch documents those integrations without connecting them.'};
    }
    return {...base,say:'This isolated demo does not execute real commands or call a model. Try “help”, “create resume for this job”, “server status”, “good morning”, “play a sample song”, or “set a timer for 15 seconds”.'};
  }
  window.fetch = async (input, options = {}) => {
    const path=typeof input==='string'?input:input.url;
    if (/^https?:/i.test(path)) return json({detail:'The demo adapter does not call external services'},418);
    const url=new URL(path,location.origin), route=url.pathname;
    const pause=450+Math.random()*550;
    if (route.startsWith('/api/stream/')) return realFetch('/static/audio/synthetic-signal.wav');
    if (route.startsWith('/api/cover/')) return realFetch('/static/example-cover.svg');
    if (route==='/api/me') return json({demo:true,actor:'Example visitor'});
    if (route==='/api/login') return json({ok:true});
    if (route==='/api/ears') return json({ready:true,engine:'Synthetic demo · no audio transcription'});
    if (route==='/api/ask') {
      await pause;
      let text='';
      try { text=JSON.parse(options.body||'{}').text||''; } catch {}
      return json(answer(text));
    }
    if (route==='/api/speak') return json({detail:'Real speech service disabled; use the browser voice when available'},503);
    if (route==='/api/vault') return json({meta:null,explanation:'This public branch deliberately contains no actual vault entries.'});
    if (route==='/api/ai-settings') return json({use_claude:false,ai_first:false,ask_first:true});
    if (route==='/api/providers') return json({providers:[]});
    if (route==='/api/native/done') return json({...base,say:'This demo does not execute native device actions.'});
    return json({demo:true,explanation:'Synthetic local-only result'});
  };
})();
