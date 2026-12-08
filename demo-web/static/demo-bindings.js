/* Public demo-only interaction bindings. */
document.querySelector('#hands').style.display='none';
document.querySelector('#q').placeholder='Try “server status”, “good morning”, “play a sample song”…';
document.querySelector('#orb').setAttribute('aria-label','Open a guided Jarvis example');
document.querySelector('#orb').onclick=() => ask('good morning');
document.querySelector('#heard').textContent='Explore Jarvis with safe examples';
document.querySelector('#say').textContent='Typed prompts, generated answers and optional browser speech—the private assistant is never contacted.';
document.querySelector('#state').textContent='Tap for a guided example';

const intro=document.createElement('section');
intro.className='card';
intro.setAttribute('aria-label','Suggested demo actions');
intro.innerHTML=`<h2>Try a feature walkthrough</h2>
  <div class="ask">
    <button class="p" data-command="help">What can Jarvis do?</button>
    <button data-command="server status">Server health</button>
    <button data-command="play a sample song">Play example audio</button>
    <button data-command="set a timer for 15 seconds">Timer demo</button>
  </div>
  <p style="color:var(--dim);font-size:13px;margin-bottom:0">The voice button uses your browser’s speech synthesis when available. The reactor starts a guided example; it does not record audio.</p>`;
document.querySelector('#cards').prepend(intro);
intro.addEventListener('click',event=>{const b=event.target.closest('[data-command]');if(b)ask(b.dataset.command);});

document.querySelector('#gear').onclick=()=>{
  const card=document.createElement('section');card.className='card';
  card.innerHTML=`<h2>Demo architecture and privacy</h2>
    <div class="row"><div class="n"><div class="t">Conversation replies</div><div class="s">Deterministic local examples, no hosted model</div></div></div>
    <div class="row"><div class="n"><div class="t">Browser speech output</div><div class="s">Optional, using your browser’s available voices</div></div></div>
    <div class="row"><div class="n"><div class="t">Speech input</div><div class="s">No microphone capture in this public build</div></div></div>
    <div class="row"><div class="n"><div class="t">Accounts and devices</div><div class="s">Provider keys, vault data and real device actions are disabled</div></div></div>
    <div class="row"><div class="n"><div class="t">Production architecture</div><div class="s">See README for the actual FastAPI/Whisper/native components</div></div></div>`;
  document.querySelector('#cards').prepend(card);
};
