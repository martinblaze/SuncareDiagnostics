/* Suncare chat widget — inline AI + live personnel chat panels */
(function () {
  if (document.querySelector('.cw')) return;

  var GEMINI_KEY = '';
  var SUPABASE_URL = '';
  var SUPABASE_KEY = '';
  var AI_MODE = 'edge';

  // Find config path relative to this script's own location
  (function loadConfig() {
    try {
      var scripts = document.querySelectorAll('script[src*="chat-widget"]');
      var scriptSrc = scripts.length ? scripts[scripts.length - 1].src : '';
      var configUrl;
      if (scriptSrc) {
        configUrl = scriptSrc.replace(/js\/chat-widget\.js.*$/, 'js/lib/config.js');
      } else {
        var loc = location.href.replace(/[^/]*$/, '');
        var inSub = location.pathname.indexOf('/app/') > -1 || location.pathname.indexOf('/admin/') > -1;
        configUrl = (inSub ? loc + '../' : loc) + 'assets/js/lib/config.js';
      }
      console.log('[ChatWidget] Loading config from:', configUrl);
      import(configUrl).then(function (cfg) {
        GEMINI_KEY = cfg.GEMINI_API_KEY || '';
        SUPABASE_URL = cfg.SUPABASE_URL || '';
        SUPABASE_KEY = cfg.SUPABASE_ANON_KEY || '';
        AI_MODE = cfg.AI_MODE || 'edge';
        console.log('[ChatWidget] Config loaded, AI mode:', AI_MODE);
      }).catch(function (err) { console.warn('[ChatWidget] Config import failed:', err); });
    } catch (err) {
      console.warn('[ChatWidget] Config setup error:', err);
    }
  })();

  /* ───── CSS ───── */
  var css = document.createElement('style');
  css.textContent = `
@keyframes cw-breathe{0%,100%{transform:scale(1);box-shadow:0 4px 20px rgba(0,0,0,.22)}50%{transform:scale(1.06);box-shadow:0 6px 28px rgba(0,0,0,.16),0 0 0 8px rgba(20,147,230,.08)}}
@keyframes cw-ping{0%{transform:scale(1);opacity:1}75%,100%{transform:scale(2.2);opacity:0}}
@keyframes cw-pop{0%{transform:scale(0)}60%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes cw-dot{0%,80%,100%{opacity:.3}40%{opacity:1}}
@keyframes cw-slideUp{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}

.cw{position:fixed;bottom:24px;right:24px;z-index:9000;font-family:var(--f-s,'Geist','Helvetica Neue',Arial,system-ui,sans-serif)}
.cw *{box-sizing:border-box;margin:0;padding:0}

/* FAB */
.cw__fab{position:relative;width:56px;height:56px;border-radius:50%;border:none;background:var(--ink,#0b0c0e);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;animation:cw-breathe 3s ease-in-out infinite;transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s ease}
.cw__fab:hover{animation:none;transform:scale(1.1);box-shadow:0 6px 30px rgba(0,0,0,.3)}
.cw__fab:active{animation:none;transform:scale(.95)}
.cw__fab.is-open{animation:none;transform:scale(1)}
.cw__fab svg{width:26px;height:26px;transition:transform .3s ease}
.cw__fab .cw-x{position:absolute;width:22px;height:22px;opacity:0;transform:rotate(-90deg) scale(.5);transition:transform .3s ease,opacity .2s ease}
.cw__fab.is-open .cw-ico{opacity:0;transform:scale(.5)}
.cw__fab.is-open .cw-x{opacity:1;transform:rotate(0) scale(1)}
.cw__badge{position:absolute;top:-2px;right:-2px;min-width:20px;height:20px;border-radius:10px;background:#1493e6;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;animation:cw-pop .35s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.cw__badge:empty{display:none}
.cw__ping{position:absolute;top:-2px;right:-2px;width:20px;height:20px;border-radius:50%;background:#1493e6;animation:cw-ping 1.5s ease-out infinite;pointer-events:none}
.cw__ping[hidden]{display:none}

/* Menu */
.cw__menu{position:absolute;bottom:66px;right:0;background:#fff;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.05);min-width:260px;padding:8px;opacity:0;visibility:hidden;transform:translateY(10px) scale(.96);transition:opacity .2s ease,transform .2s cubic-bezier(.23,1,.32,1),visibility .2s;pointer-events:none}
.cw__menu.is-open{opacity:1;visibility:visible;transform:translateY(0) scale(1);pointer-events:auto}
.cw__menu::after{content:'';position:absolute;bottom:-6px;right:22px;width:12px;height:12px;background:#fff;border-radius:2px;transform:rotate(45deg);box-shadow:2px 2px 4px rgba(0,0,0,.05)}
.cw__mhd{padding:10px 12px 6px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:#6b7178}
.cw__opt{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:8px;text-decoration:none;color:#0b0c0e;cursor:pointer;border:none;background:none;width:100%;font:inherit;transition:background .15s,transform .15s;text-align:left}
.cw__opt:hover{background:#f5f7f9;transform:translateX(2px)}
.cw__opt:active{background:#eef7fd}
.cw__oi{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.cw__oi--ai{background:linear-gradient(135deg,#f0eeff,#e0d8ff)}
.cw__oi--ai svg{color:#7c3aed}
.cw__oi--wa{background:linear-gradient(135deg,#e8faf0,#c6f0d8)}
.cw__oi--wa svg{color:#25d366}
.cw__oi--call{background:linear-gradient(135deg,#eef7fd,#d4edfc)}
.cw__oi--call svg{color:#1493e6}
.cw__oi--live{background:linear-gradient(135deg,#fff3e0,#ffe0b2)}
.cw__oi--live svg{color:#e65100}
.cw__ot{font-size:14px;font-weight:500;line-height:1.3}
.cw__os{font-size:12px;color:#6b7178;margin-top:1px}
.cw__dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#25d366;margin-left:6px;vertical-align:middle}

/* Chat Panel (shared by both AI + Live) */
.cw__panel{position:fixed;bottom:24px;right:24px;width:390px;height:540px;background:#fff;border-radius:16px;box-shadow:0 12px 48px rgba(0,0,0,.2),0 0 0 1px rgba(0,0,0,.06);display:none;flex-direction:column;overflow:hidden;animation:cw-slideUp .3s cubic-bezier(.23,1,.32,1)}
.cw__panel.is-open{display:flex}

.cw__phd{padding:16px 16px 12px;border-bottom:1px solid #eee;display:flex;align-items:center;gap:10px;flex-shrink:0}
.cw__phd-back{width:32px;height:32px;border-radius:8px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
.cw__phd-back:hover{background:#f5f7f9}
.cw__phd-back svg{width:18px;height:18px;color:#6b7178}
.cw__phd-info{flex:1}
.cw__phd-name{font-size:15px;font-weight:600;color:#0b0c0e}
.cw__phd-status{font-size:12px;color:#6b7178}
.cw__phd-close{width:32px;height:32px;border-radius:8px;border:none;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s}
.cw__phd-close:hover{background:#f5f7f9}
.cw__phd-close svg{width:18px;height:18px;color:#6b7178}

.cw__msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px}
.cw__msg{max-width:82%;padding:10px 14px;border-radius:14px;font-size:13.5px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}
.cw__msg--user{align-self:flex-end;background:var(--ink,#0b0c0e);color:#fff;border-bottom-right-radius:4px}
.cw__msg--bot{align-self:flex-start;background:#f5f7f9;color:#0b0c0e;border-bottom-left-radius:4px}
.cw__msg--bot strong{font-weight:600}.cw__msg--bot em{font-style:italic}
.cw__msg--system{align-self:center;font-size:11px;color:#6b7178;text-align:center;padding:4px 8px;background:transparent;max-width:100%}
.cw__typing{align-self:flex-start;display:flex;gap:4px;padding:10px 14px;background:#f5f7f9;border-radius:14px;border-bottom-left-radius:4px}
.cw__typing span{width:6px;height:6px;border-radius:50%;background:#9ca3af;animation:cw-dot 1.4s infinite}
.cw__typing span:nth-child(2){animation-delay:.2s}
.cw__typing span:nth-child(3){animation-delay:.4s}

.cw__quick{padding:0 16px 8px;display:flex;flex-wrap:wrap;gap:6px}
.cw__qbtn{background:#fff;border:1px solid #e7e9ec;border-radius:18px;padding:5px 12px;font-size:12px;cursor:pointer;transition:all .15s;color:#0b0c0e;font-family:inherit}
.cw__qbtn:hover{background:#eef7fd;border-color:#1493e6}

.cw__inp{padding:12px;border-top:1px solid #eee;display:flex;gap:8px;flex-shrink:0}
.cw__inp textarea{flex:1;border:1px solid #e7e9ec;border-radius:12px;padding:9px 14px;font-size:16px;resize:none;min-height:40px;max-height:100px;font-family:inherit;line-height:1.5;outline:none}
.cw__inp textarea:focus{border-color:#1493e6}
.cw__inp button{width:40px;height:40px;border-radius:10px;border:none;background:var(--ink,#0b0c0e);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform .15s}
.cw__inp button:hover{transform:scale(1.05)}
.cw__inp button:active{transform:scale(.95)}
.cw__inp button:disabled{opacity:.4;cursor:not-allowed}
.cw__inp button svg{width:18px;height:18px}

.cw__disc{padding:8px 14px;background:#fef9ee;font-size:11px;color:#92700c;line-height:1.4;border-bottom:1px solid #f5ecd0;flex-shrink:0}

/* Live chat intro form */
.cw__lform{padding:20px 16px;flex:1;overflow-y:auto}
.cw__lform p{font-size:13px;color:#6b7178;margin-bottom:16px;line-height:1.5}
.cw__lf-group{margin-bottom:12px}
.cw__lf-group label{display:block;font-size:12px;font-weight:600;color:#0b0c0e;margin-bottom:4px}
.cw__lf-group input,.cw__lf-group select,.cw__lf-group textarea{width:100%;border:1px solid #e7e9ec;border-radius:10px;padding:9px 12px;font-size:16px;font-family:inherit;outline:none;transition:border-color .15s}
.cw__lf-group input:focus,.cw__lf-group select:focus,.cw__lf-group textarea:focus{border-color:#1493e6}
.cw__lf-group textarea{min-height:70px;resize:vertical}
.cw__lf-btn{width:100%;padding:11px;border:none;border-radius:10px;background:var(--ink,#0b0c0e);color:#fff;font-size:14px;font-weight:600;cursor:pointer;transition:transform .15s,opacity .15s;font-family:inherit;margin-top:4px}
.cw__lf-btn:hover{transform:scale(1.02)}
.cw__lf-btn:active{transform:scale(.98)}
.cw__lf-btn:disabled{opacity:.5;cursor:not-allowed}

/* Mobile */
@media(max-width:500px){
  .cw{bottom:80px;right:16px}
  .cw__fab{width:50px;height:50px}
  .cw__fab svg{width:22px;height:22px}
  .cw__menu{min-width:230px;bottom:60px}
  .cw__panel{bottom:0;right:0;width:100vw;height:100vh;height:100dvh;border-radius:0}
}
@media(prefers-reduced-motion:reduce){
  .cw__fab{animation:none}
  .cw__ping{display:none}
  .cw__panel{animation:none}
}
`;
  document.head.appendChild(css);

  /* ───── DOM ───── */
  var root = document.createElement('div');
  root.className = 'cw';
  root.innerHTML = `
<!-- Menu -->
<div class="cw__menu" id="cw-menu">
  <div class="cw__mhd">How can we help?</div>
  <button class="cw__opt" data-action="ai">
    <div class="cw__oi cw__oi--ai"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M9 9h.01M15 9h.01M8 14s1.5 2 4 2 4-2 4-2"/></svg></div>
    <div><div class="cw__ot">AI Health Assistant</div><div class="cw__os">Instant answers, 24/7</div></div>
  </button>
  <button class="cw__opt" data-action="live">
    <div class="cw__oi cw__oi--live"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><circle cx="9" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1" fill="currentColor" stroke="none"/></svg></div>
    <div><div class="cw__ot">Live Chat<span class="cw__dot"></span></div><div class="cw__os">Talk to our team directly</div></div>
  </button>
  <a class="cw__opt" href="https://wa.me/2348038260161?text=Hello%20Suncare%2C%20I%20have%20a%20question." target="_blank" rel="noopener">
    <div class="cw__oi cw__oi--wa"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.05 21.785c-1.735 0-3.44-.467-4.932-1.348l-.354-.21-3.666.962.978-3.572-.231-.367A9.71 9.71 0 0 1 2.3 12.05C2.3 6.674 6.674 2.3 12.05 2.3c2.608 0 5.058 1.016 6.9 2.858a9.69 9.69 0 0 1 2.85 6.892c-.003 5.376-4.377 9.735-9.75 9.735zM12.05.5C5.684.5.5 5.684.5 12.05c0 2.033.531 4.022 1.54 5.779L.5 23.5l5.823-1.527A11.5 11.5 0 0 0 12.05 23.5c6.366 0 11.55-5.184 11.55-11.55S18.416.5 12.05.5z"/></svg></div>
    <div><div class="cw__ot">WhatsApp</div><div class="cw__os">Message on WhatsApp</div></div>
  </a>
  <a class="cw__opt" href="tel:+2348038260161">
    <div class="cw__oi cw__oi--call"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg></div>
    <div><div class="cw__ot">Call the Lab</div><div class="cw__os">0803 826 0161</div></div>
  </a>
</div>

<!-- AI Chat Panel -->
<div class="cw__panel" id="cw-ai-panel">
  <div class="cw__phd">
    <button class="cw__phd-back" id="cw-ai-back" title="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
    <div class="cw__phd-info">
      <div class="cw__phd-name">AI Health Assistant</div>
      <div class="cw__phd-status">Powered by AI · Always available</div>
    </div>
    <button class="cw__phd-close" id="cw-ai-close" title="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
  </div>
  <div class="cw__disc">This assistant provides <strong>general health info only</strong>. It cannot diagnose or prescribe. Always consult a doctor.</div>
  <div class="cw__msgs" id="cw-ai-msgs">
    <div class="cw__msg cw__msg--bot">Hello! I'm Suncare's health assistant. I can explain tests, answer health questions, or help with our lab services.

How can I help you?</div>
  </div>
  <div class="cw__quick" id="cw-ai-quick">
    <button class="cw__qbtn">What tests do you offer?</button>
    <button class="cw__qbtn">What is a full blood count?</button>
    <button class="cw__qbtn">How to prepare for a blood test?</button>
    <button class="cw__qbtn">Where is Suncare located?</button>
  </div>
  <div class="cw__inp">
    <textarea id="cw-ai-input" placeholder="Ask a health question..." rows="1"></textarea>
    <button id="cw-ai-send" title="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>
  </div>
</div>

<!-- Live Chat Panel -->
<div class="cw__panel" id="cw-live-panel">
  <div class="cw__phd">
    <button class="cw__phd-back" id="cw-live-back" title="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></button>
    <div class="cw__phd-info">
      <div class="cw__phd-name">Live Chat</div>
      <div class="cw__phd-status" id="cw-live-status">Suncare Team · Online</div>
    </div>
    <button class="cw__phd-close" id="cw-live-close" title="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
  </div>

  <!-- Step 1: Intro form (shown first) -->
  <div class="cw__lform" id="cw-live-form">
    <p>Start a conversation with our team. No account needed — just tell us your name and how to reach you.</p>
    <div class="cw__lf-group">
      <label for="cw-live-name">Your Name</label>
      <input id="cw-live-name" type="text" placeholder="e.g. Chioma" required>
    </div>
    <div class="cw__lf-group">
      <label for="cw-live-phone">Phone / WhatsApp</label>
      <input id="cw-live-phone" type="tel" placeholder="e.g. 08012345678">
    </div>
    <div class="cw__lf-group">
      <label for="cw-live-topic">What do you need help with?</label>
      <select id="cw-live-topic">
        <option value="general">General Inquiry</option>
        <option value="booking">Booking a Test</option>
        <option value="results">My Results</option>
        <option value="pricing">Test Pricing</option>
        <option value="other">Other</option>
      </select>
    </div>
    <div class="cw__lf-group">
      <label for="cw-live-firstmsg">Your Message</label>
      <textarea id="cw-live-firstmsg" placeholder="Type your message here..." rows="3"></textarea>
    </div>
    <button class="cw__lf-btn" id="cw-live-start">Start Chat</button>
  </div>

  <!-- Step 2: Chat messages (shown after form) -->
  <div class="cw__msgs" id="cw-live-msgs" style="display:none"></div>
  <div class="cw__inp" id="cw-live-inp" style="display:none">
    <textarea id="cw-live-input" placeholder="Type a message..." rows="1"></textarea>
    <button id="cw-live-send" title="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>
  </div>
</div>

<!-- FAB -->
<button class="cw__fab" id="cw-fab" aria-label="Chat with us" type="button">
  <span class="cw__ping" id="cw-ping" hidden></span>
  <span class="cw__badge" id="cw-badge"></span>
  <svg class="cw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg>
  <svg class="cw-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
</button>`;
  document.body.appendChild(root);

  /* ───── Elements ───── */
  var fab = document.getElementById('cw-fab');
  var menu = document.getElementById('cw-menu');
  var aiPanel = document.getElementById('cw-ai-panel');
  var livePanel = document.getElementById('cw-live-panel');
  var aiMsgs = document.getElementById('cw-ai-msgs');
  var aiInput = document.getElementById('cw-ai-input');
  var aiSend = document.getElementById('cw-ai-send');
  var aiQuick = document.getElementById('cw-ai-quick');
  var liveMsgs = document.getElementById('cw-live-msgs');
  var liveInput = document.getElementById('cw-live-input');
  var liveSend = document.getElementById('cw-live-send');
  var liveForm = document.getElementById('cw-live-form');
  var liveInp = document.getElementById('cw-live-inp');
  var badge = document.getElementById('cw-badge');
  var ping = document.getElementById('cw-ping');

  var state = 'closed'; // closed | menu | ai | live

  function setState(s) {
    state = s;
    menu.classList.toggle('is-open', s === 'menu');
    fab.classList.toggle('is-open', s === 'menu');
    aiPanel.classList.toggle('is-open', s === 'ai');
    livePanel.classList.toggle('is-open', s === 'live');
    fab.style.display = (s === 'ai' || s === 'live') ? 'none' : '';
  }

  /* ───── FAB click ───── */
  fab.addEventListener('click', function () {
    setState(state === 'menu' ? 'closed' : 'menu');
  });

  document.addEventListener('click', function (e) {
    if (!root.contains(e.target) && state === 'menu') setState('closed');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setState('closed');
  });

  /* ───── Menu → AI ───── */
  root.querySelector('[data-action="ai"]').addEventListener('click', function () {
    setState('ai');
    aiInput.focus();
  });

  /* ───── Menu → Live ───── */
  root.querySelector('[data-action="live"]').addEventListener('click', function () {
    setState('live');
    document.getElementById('cw-live-name').focus();
  });

  /* Back / Close — AI */
  document.getElementById('cw-ai-back').addEventListener('click', function () { setState('menu'); });
  document.getElementById('cw-ai-close').addEventListener('click', function () { setState('closed'); });

  /* Back / Close — Live */
  document.getElementById('cw-live-back').addEventListener('click', function () { setState('menu'); });
  document.getElementById('cw-live-close').addEventListener('click', function () { setState('closed'); });

  /* ═══════════════ AI CHAT ═══════════════ */
  var SYSTEM = 'Health info assistant for Suncare Medical Diagnostics, Uromi, Edo State, Nigeria. Explain tests, health topics, lab services. NOT a doctor — never diagnose/prescribe. Recommend consulting a professional. Emergencies: call 112. Keep answers under 100 words. Be warm, simple. Location: 68 Old Agbor Rd (Idijie Junction), Uromi. Mon-Sat 8AM-7PM. Phone: 0803 826 0161. Tests: Haematology, Clinical Chemistry, Microbiology, Serology, Hormones, Ultrasound, Blood Bank. Never share patient data. Redirect off-topic questions.';

  var aiHistory = [];
  var aiLoading = false;

  function formatMd(text) {
    var safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/\*(.+?)\*/g, '<em>$1</em>');
    safe = safe.replace(/^[\*\-]\s+/gm, '• ');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  }

  function addAiMsg(text, role) {
    var div = document.createElement('div');
    div.className = 'cw__msg cw__msg--' + (role === 'user' ? 'user' : 'bot');
    if (role === 'user') {
      div.textContent = text;
    } else {
      div.innerHTML = formatMd(text);
    }
    aiMsgs.appendChild(div);
    aiMsgs.scrollTop = aiMsgs.scrollHeight;
  }

  function showTyping(container) {
    var d = document.createElement('div');
    d.className = 'cw__typing';
    d.id = 'cw-typing';
    d.innerHTML = '<span></span><span></span><span></span>';
    container.appendChild(d);
    container.scrollTop = container.scrollHeight;
  }

  function hideTyping() {
    var t = document.getElementById('cw-typing');
    if (t) t.remove();
  }

  async function callAI(message) {
    if (AI_MODE === 'edge' && SUPABASE_URL) {
      return callEdgeFunction(message);
    }
    if (!GEMINI_KEY) throw new Error('AI not configured');
    return callGeminiDirect(message);
  }

  async function callEdgeFunction(message) {
    var history = aiHistory.slice(-8).map(function (m) {
      return { role: m.role, content: m.content };
    });
    var res = await fetch(SUPABASE_URL + '/functions/v1/ai-chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + SUPABASE_KEY,
      },
      body: JSON.stringify({ message: message, history: history }),
    });
    var data = await res.json();
    if (!res.ok) {
      console.error('[ChatWidget] Edge function error ' + res.status + ':', JSON.stringify(data));
      throw new Error('AI unavailable (' + res.status + ')');
    }
    return data.reply || data.response || data.text || 'Sorry, I could not generate a response.';
  }

  async function callGeminiDirect(message) {
    var contents = [];
    var recent = aiHistory.slice(-8);
    for (var i = 0; i < recent.length; i++) {
      contents.push({ role: recent[i].role === 'user' ? 'user' : 'model', parts: [{ text: recent[i].content }] });
    }
    contents.push({ role: 'user', parts: [{ text: message }] });
    var body = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 350 }
    };
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + GEMINI_KEY;
    var res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.status === 503) {
      await new Promise(function (r) { setTimeout(r, 2000); });
      res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    }
    if (!res.ok) {
      var errBody = await res.text();
      console.error('[ChatWidget] Gemini error ' + res.status + ':', errBody);
      throw new Error('AI unavailable (' + res.status + ')');
    }
    var data = await res.json();
    return (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text) || 'Sorry, I could not generate a response.';
  }

  async function sendAi(text) {
    if (aiLoading || !text.trim()) return;
    var msg = text.trim().slice(0, 1500);
    aiLoading = true;
    aiInput.value = '';
    aiInput.style.height = 'auto';
    aiSend.disabled = true;
    aiQuick.style.display = 'none';
    addAiMsg(msg, 'user');
    aiHistory.push({ role: 'user', content: msg });
    showTyping(aiMsgs);
    try {
      var reply = await callAI(msg);
      hideTyping();
      addAiMsg(reply, 'bot');
      aiHistory.push({ role: 'assistant', content: reply });
    } catch (e) {
      console.error('[ChatWidget] AI send error:', e);
      hideTyping();
      addAiMsg("Sorry, I'm unable to respond right now. Please contact the lab at 0803 826 0161 or via WhatsApp.", 'bot');
    }
    aiLoading = false;
    aiSend.disabled = false;
    aiInput.focus();
  }

  aiSend.addEventListener('click', function () { sendAi(aiInput.value); });
  aiInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAi(aiInput.value); }
  });
  aiInput.addEventListener('input', function () {
    aiInput.style.height = 'auto';
    aiInput.style.height = Math.min(aiInput.scrollHeight, 100) + 'px';
  });
  aiQuick.addEventListener('click', function (e) {
    if (e.target.classList.contains('cw__qbtn')) sendAi(e.target.textContent);
  });

  /* ═══════════════ LIVE CHAT ═══════════════ */
  var liveUser = null;
  var liveMessages = [];
  var liveLoading = false;
  var liveChannel = null;
  var LIVE_STORAGE_KEY = 'smd-live-chat';

  function saveLiveState() {
    try {
      localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify({ user: liveUser, messages: liveMessages }));
    } catch (e) {}
  }

  function loadLiveState() {
    try {
      var raw = localStorage.getItem(LIVE_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  function addLiveMsg(text, role) {
    var div = document.createElement('div');
    div.className = 'cw__msg cw__msg--' + (role === 'user' ? 'user' : role === 'system' ? 'system' : 'bot');
    div.textContent = text;
    liveMsgs.appendChild(div);
    liveMsgs.scrollTop = liveMsgs.scrollHeight;
    liveMessages.push({ text: text, role: role, ts: Date.now() });
    saveLiveState();
  }

  function restoreLiveMsg(text, role) {
    var div = document.createElement('div');
    div.className = 'cw__msg cw__msg--' + (role === 'user' ? 'user' : role === 'system' ? 'system' : 'bot');
    div.textContent = text;
    liveMsgs.appendChild(div);
  }

  function showLiveChatArea() {
    liveForm.style.display = 'none';
    liveMsgs.style.display = 'flex';
    liveInp.style.display = 'flex';
  }

  var VAPID_PUB = 'BHAExLzrtm5YIVUvy_QV-Z-LrXIip8qwXkZhDC4mQlH1H5oSmy_ZuK31ekAlhvaaGXhXumljIhhDS_VOVTD8iuw';

  function getVisitorToken() {
    var t = localStorage.getItem('smd-visitor-token');
    if (!t) {
      t = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem('smd-visitor-token', t);
    }
    return t;
  }

  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var arr = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  async function saveVisitorPushSub(sub) {
    if (!SUPABASE_URL || !SUPABASE_KEY) return;
    var subJson = sub.toJSON();
    var token = getVisitorToken();
    try {
      await fetch(SUPABASE_URL + '/rest/v1/push_subscriptions', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          visitor_token: token,
          endpoint: subJson.endpoint,
          keys_json: subJson.keys
        })
      });
    } catch (e) {
      console.warn('[CW Push] save error:', e);
    }
  }

  function promptPushForLiveChat() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'denied') return;
    if (Notification.permission === 'granted') {
      subscribePushSilently();
      return;
    }
    var dismissed = localStorage.getItem('cw_push_dismissed_at');
    if (dismissed && Date.now() - Number(dismissed) < 300000) return;

    setTimeout(function () {
      addLiveMsg('Enable push notifications to get alerted when our team replies — even after you leave the site.', 'system');
      var wrap = document.createElement('div');
      wrap.style.cssText = 'align-self:center; display:flex; gap:8px; padding:4px 0;';
      wrap.innerHTML = '<button class="cw__qbtn" id="cw-push-yes" style="background:#0b0c0e;color:#fff;border-color:#0b0c0e;">Enable notifications</button><button class="cw__qbtn" id="cw-push-no">Not now</button>';
      liveMsgs.appendChild(wrap);
      liveMsgs.scrollTop = liveMsgs.scrollHeight;

      wrap.querySelector('#cw-push-yes').addEventListener('click', async function () {
        wrap.remove();
        try {
          var perm = await Notification.requestPermission();
          if (perm === 'granted') {
            await subscribePushSilently();
            addLiveMsg('Notifications enabled! You\'ll be alerted when we reply.', 'system');
          }
        } catch (e) {
          console.warn('[CW Push] enable error:', e);
        }
      });
      wrap.querySelector('#cw-push-no').addEventListener('click', function () {
        wrap.remove();
        localStorage.setItem('cw_push_dismissed_at', String(Date.now()));
      });
    }, 2000);
  }

  async function subscribePushSilently() {
    try {
      var swPath = (function () {
        var scripts = document.querySelectorAll('script[src*="chat-widget"]');
        var src = scripts.length ? scripts[scripts.length - 1].src : '';
        if (src) return src.replace(/assets\/js\/chat-widget\.js.*$/, 'sw.js');
        var p = location.pathname;
        var base = p.indexOf('/app/') > -1 ? p.substring(0, p.indexOf('/app/')) + '/'
                 : p.indexOf('/admin/') > -1 ? p.substring(0, p.indexOf('/admin/')) + '/'
                 : p.substring(0, p.lastIndexOf('/') + 1);
        return base + 'sw.js';
      })();
      var reg = await navigator.serviceWorker.register(swPath);
      await navigator.serviceWorker.ready;
      var sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUB)
        });
      }
      await saveVisitorPushSub(sub);
    } catch (e) {
      console.warn('[CW Push] subscribe error:', e);
    }
  }

  // Restore previous live chat session on load
  var saved = loadLiveState();
  if (saved && saved.user && saved.user.chatId) {
    liveUser = saved.user;
    liveMessages = saved.messages || [];
    showLiveChatArea();
    for (var k = 0; k < liveMessages.length; k++) {
      restoreLiveMsg(liveMessages[k].text, liveMessages[k].role);
    }
    liveMsgs.scrollTop = liveMsgs.scrollHeight;
    pollForReplies(liveUser.chatId);
  }

  document.getElementById('cw-live-start').addEventListener('click', function () {
    var nameEl = document.getElementById('cw-live-name');
    var phoneEl = document.getElementById('cw-live-phone');
    var topicEl = document.getElementById('cw-live-topic');
    var msgEl = document.getElementById('cw-live-firstmsg');

    var name = nameEl.value.trim();
    var phone = phoneEl.value.trim();
    var topic = topicEl.value;
    var firstMsg = msgEl.value.trim();

    if (!name) { nameEl.focus(); return; }
    if (!firstMsg) { msgEl.focus(); return; }

    liveUser = { name: name, phone: phone, topic: topic };

    showLiveChatArea();

    addLiveMsg('Connected as ' + name + '. A team member will respond shortly.', 'system');
    addLiveMsg(firstMsg, 'user');

    tryConnectLiveChat(firstMsg);
    promptPushForLiveChat();
  });

  async function tryConnectLiveChat(firstMessage) {
    if (!SUPABASE_URL || !SUPABASE_KEY) {
      sendViaWhatsApp(firstMessage);
      return;
    }

    try {
      var res = await fetch(SUPABASE_URL + '/rest/v1/live_chats', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          visitor_name: liveUser.name,
          visitor_phone: liveUser.phone || null,
          topic: liveUser.topic,
          status: 'waiting',
          visitor_token: getVisitorToken()
        })
      });

      if (!res.ok) throw new Error('Could not start chat');

      var data = await res.json();
      var chatId = Array.isArray(data) ? data[0].id : data.id;
      liveUser.chatId = chatId;
      saveLiveState();

      await fetch(SUPABASE_URL + '/rest/v1/live_chat_messages', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          sender: 'visitor',
          sender_name: liveUser.name,
          message: firstMessage
        })
      });

      pollForReplies(chatId);
      addLiveMsg('Your message has been sent. Our team typically responds within a few minutes during working hours (Mon-Sat, 8AM-7PM).', 'system');
    } catch (e) {
      sendViaWhatsApp(firstMessage);
    }
  }

  function sendViaWhatsApp(message) {
    addLiveMsg('Live chat is currently connecting through WhatsApp. Opening WhatsApp...', 'system');
    var text = 'Hi Suncare, my name is ' + liveUser.name + '.\nTopic: ' + liveUser.topic + '\n\n' + message;
    if (liveUser.phone) text += '\n\nMy phone: ' + liveUser.phone;
    setTimeout(function () {
      window.open('https://wa.me/2348038260161?text=' + encodeURIComponent(text), '_blank');
    }, 800);
    addLiveMsg('You can also continue the conversation here if the team is online, or check WhatsApp for a reply.', 'system');
  }

  var pollTimer = null;
  function pollForReplies(chatId) {
    if (pollTimer) clearInterval(pollTimer);
    var lastCheck = new Date().toISOString();

    pollTimer = setInterval(async function () {
      try {
        var res = await fetch(
          SUPABASE_URL + '/rest/v1/live_chat_messages?chat_id=eq.' + chatId + '&sender=eq.staff&created_at=gt.' + encodeURIComponent(lastCheck) + '&order=created_at.asc',
          { headers: { 'apikey': SUPABASE_KEY, 'Accept': 'application/json' } }
        );
        if (!res.ok) return;
        var msgs = await res.json();
        if (Array.isArray(msgs) && msgs.length > 0) {
          for (var i = 0; i < msgs.length; i++) {
            addLiveMsg((msgs[i].sender_name || 'Staff') + ': ' + msgs[i].message, 'bot');
          }
          lastCheck = msgs[msgs.length - 1].created_at;
          if (state !== 'live') {
            badge.textContent = '!';
            ping.hidden = false;
            setTimeout(function () { ping.hidden = true; }, 5000);
          }
        }
      } catch (e) {}
    }, 5000);
  }

  async function sendLiveMessage(text) {
    if (liveLoading || !text.trim()) return;
    var msg = text.trim().slice(0, 2000);
    liveLoading = true;
    liveInput.value = '';
    liveInput.style.height = 'auto';
    liveSend.disabled = true;

    addLiveMsg(msg, 'user');

    if (liveUser && liveUser.chatId) {
      try {
        await fetch(SUPABASE_URL + '/rest/v1/live_chat_messages', {
          method: 'POST',
          headers: {
            'apikey': SUPABASE_KEY,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chat_id: liveUser.chatId,
            sender: 'visitor',
            sender_name: liveUser.name,
            message: msg
          })
        });
      } catch (e) {
        addLiveMsg('Message could not be sent. Please try again.', 'system');
      }
    } else {
      var waText = liveUser.name + ': ' + msg;
      window.open('https://wa.me/2348038260161?text=' + encodeURIComponent(waText), '_blank');
    }

    liveLoading = false;
    liveSend.disabled = false;
    liveInput.focus();
  }

  liveSend.addEventListener('click', function () { sendLiveMessage(liveInput.value); });
  liveInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendLiveMessage(liveInput.value); }
  });
  liveInput.addEventListener('input', function () {
    liveInput.style.height = 'auto';
    liveInput.style.height = Math.min(liveInput.scrollHeight, 100) + 'px';
  });

  /* ───── Unread check ───── */
  function checkSession() {
    try {
      if (!SUPABASE_URL || !SUPABASE_KEY) return;
      var raw = localStorage.getItem('smd-auth');
      if (!raw) {
        raw = localStorage.getItem('sb-' + SUPABASE_URL.split('//')[1].split('.')[0] + '-auth-token');
      }
      if (!raw) return;
      var session;
      try { session = JSON.parse(raw); } catch (e) { return; }
      var token = session.access_token || (session.currentSession && session.currentSession.access_token);
      if (!token) return;
      fetch(SUPABASE_URL + '/rest/v1/notifications?is_read=eq.false&select=id&limit=10', {
        headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + token, 'Accept': 'application/json' }
      }).then(function (r) { return r.json(); }).then(function (data) {
        if (Array.isArray(data) && data.length > 0) {
          badge.textContent = data.length > 9 ? '9+' : data.length;
          ping.hidden = false;
          setTimeout(function () { ping.hidden = true; }, 5000);
        }
      }).catch(function () {});
    } catch (e) {}
  }

  setTimeout(checkSession, 3000);
  setInterval(checkSession, 60000);
})();
