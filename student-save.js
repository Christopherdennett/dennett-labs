/* Per-student save slots for Dennett digital labs.
   Load as the first script in <head>. Every localStorage key the lab uses is
   stored under the chosen student's slot, so several students can share one
   device without seeing or overwriting each other's work. */
(function () {
  'use strict';
  var LS;
  try {
    LS = window.localStorage;
    LS.setItem('dl-probe', '1');
    LS.removeItem('dl-probe');
  } catch (e) {
    return; // storage blocked: the lab runs as before, without saving
  }

  var SS = null;
  try { SS = window.sessionStorage; SS.setItem('dl-probe', '1'); SS.removeItem('dl-probe'); } catch (e) { SS = null; }

  var LAB = (location.pathname.split('/').pop() || 'lab').replace(/\.html?$/, '') || 'lab';
  var K_PROFILES = 'dl-profiles:' + LAB;
  var K_ACTIVE = 'dl-active:' + LAB;
  var K_CHOSEN = 'dl-chosen:' + LAB;

  var proto = Storage.prototype;
  var rawGet = proto.getItem, rawSet = proto.setItem, rawRemove = proto.removeItem;
  function get(k) { return rawGet.call(LS, k); }
  function set(k, v) { rawSet.call(LS, k, v); }
  function del(k) { rawRemove.call(LS, k); }

  function loadProfiles() {
    try { var p = JSON.parse(get(K_PROFILES) || '[]'); return Array.isArray(p) ? p : []; } catch (e) { return []; }
  }
  function saveProfiles(p) { set(K_PROFILES, JSON.stringify(p)); }

  var profiles = loadProfiles();
  var active = get(K_ACTIVE);
  if (active && !profiles.some(function (p) { return p.id === active; })) active = null;
  var chosenThisVisit = SS ? rawGet.call(SS, K_CHOSEN) : null;
  var needPicker = !(active && chosenThisVisit === active);

  var prefix = 'dl-p:' + (active || '_none') + ':';
  function mapped(store, k) {
    return store === LS && typeof k === 'string' && k.indexOf('dl-') !== 0 && k.indexOf('statsig') !== 0;
  }
  proto.getItem = function (k) { return rawGet.call(this, mapped(this, k) ? prefix + k : k); };
  proto.setItem = function (k, v) {
    if (mapped(this, k)) {
      if (!active) return; // nobody chosen yet: don't save into a shared slot
      touch();
      return rawSet.call(this, prefix + k, v);
    }
    return rawSet.call(this, k, v);
  };
  proto.removeItem = function (k) { return rawRemove.call(this, mapped(this, k) ? prefix + k : k); };

  var lastTouch = 0;
  function touch() {
    var now = Date.now();
    if (now - lastTouch < 30000) return;
    lastTouch = now;
    var p = loadProfiles();
    for (var i = 0; i < p.length; i++) if (p[i].id === active) { p[i].last = now; saveProfiles(p); break; }
  }

  function choose(id) {
    set(K_ACTIVE, id);
    if (SS) rawSet.call(SS, K_CHOSEN, id);
    if (id === active) { hidePicker(); return; }
    location.reload();
  }
  function wipe(id) {
    var pre = 'dl-p:' + id + ':', doomed = [];
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (k && k.indexOf(pre) === 0) doomed.push(k); }
    doomed.forEach(del);
    saveProfiles(loadProfiles().filter(function (p) { return p.id !== id; }));
    if (get(K_ACTIVE) === id) del(K_ACTIVE);
  }

  /* ---------- picker UI ---------- */
  var css =
    'html.dl-picking body>*:not(#dl-picker){visibility:hidden!important}' +
    'html.dl-picking,html.dl-picking body{overflow:hidden!important}' +
    '#dl-picker{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:16px;' +
    'background:radial-gradient(120% 120% at 20% 0%,#12324a 0%,#0a1824 55%,#060d14 100%);color:#e8f1f6;' +
    'font:16px/1.5 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;overflow:auto;visibility:visible!important}' +
    '#dl-picker *{box-sizing:border-box}' +
    '#dl-picker .dl-card{width:min(520px,100%);background:#0f2333;border:2px solid #22c3e6;border-radius:16px;padding:22px;display:grid;gap:14px;box-shadow:0 20px 60px -20px #000}' +
    '#dl-picker h2{margin:0;font:800 1.45rem/1.2 "Bricolage Grotesque","Segoe UI",system-ui,sans-serif;color:#fff}' +
    '#dl-picker .dl-lab{font:600 .78rem/1.3 ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;color:#7fd6ea}' +
    '#dl-picker .dl-sub{margin:0;color:#a9bfcc;font-size:.93rem}' +
    '#dl-picker ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;max-height:46vh;overflow:auto}' +
    '#dl-picker li{display:flex;gap:8px;align-items:stretch}' +
    '#dl-picker button{font:inherit;cursor:pointer;border-radius:10px;min-height:44px}' +
    '#dl-picker .dl-who{flex:1;text-align:left;background:#14324a;color:#fff;border:1px solid #2c5874;padding:8px 14px;display:grid}' +
    '#dl-picker .dl-who:hover,#dl-picker .dl-who:focus-visible{border-color:#22c3e6;outline:none;background:#18405e}' +
    '#dl-picker .dl-who b{font-size:1.05rem}' +
    '#dl-picker .dl-who span{font-size:.8rem;color:#9fb7c5}' +
    '#dl-picker .dl-x{background:transparent;color:#ffb48a;border:1px solid #5a3a2c;padding:0 12px;font-size:.85rem}' +
    '#dl-picker .dl-x:hover{border-color:#ffb48a}' +
    '#dl-picker .dl-confirm{flex:1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#2a1a14;border:1px solid #7a4a34;border-radius:10px;padding:8px 12px;font-size:.92rem}' +
    '#dl-picker .dl-confirm button{min-height:36px;padding:0 14px;border:0;font-weight:700}' +
    '#dl-picker .dl-yes{background:#e0663a;color:#fff}' +
    '#dl-picker .dl-no{background:#2c3b44;color:#fff}' +
    '#dl-picker form{display:flex;gap:8px;flex-wrap:wrap}' +
    '#dl-picker input{flex:1 1 220px;min-width:0;font:inherit;color:#fff;background:#0a1a26;border:1px solid #2c5874;border-radius:10px;padding:10px 12px;min-height:44px}' +
    '#dl-picker input:focus{outline:3px solid #22c3e6;outline-offset:1px}' +
    '#dl-picker .dl-go{background:#22c3e6;color:#04202b;border:0;font-weight:800;padding:0 18px}' +
    '#dl-picker .dl-cancel{background:transparent;color:#a9bfcc;border:1px solid #2c5874;padding:0 14px;justify-self:start}' +
    '#dl-picker .dl-note{margin:0;font-size:.82rem;color:#8ea6b4;border-top:1px solid #1f3d52;padding-top:12px}' +
    '#dl-picker .dl-err{color:#ffb48a;font-size:.88rem;min-height:1.2em;margin:0}' +
    '#dl-chip{position:fixed;right:max(10px,env(safe-area-inset-right,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:2147483645;' +
    'display:flex;gap:8px;align-items:center;background:#0f2333;color:#e8f1f6;border:1.5px solid #22c3e6;border-radius:999px;padding:6px 6px 6px 14px;' +
    'font:600 .85rem/1.2 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;box-shadow:0 8px 24px -10px #000;max-width:calc(100vw - 20px)}' +
    '#dl-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#dl-chip button{font:inherit;cursor:pointer;background:#22c3e6;color:#04202b;border:0;border-radius:999px;padding:6px 12px;min-height:32px;font-weight:800;flex:none}' +
    '@media print{#dl-chip,#dl-picker{display:none!important}}';

  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
  if (needPicker) document.documentElement.classList.add('dl-picking');

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(ts) {
    if (!ts) return 'not started yet';
    var d = new Date(ts);
    return 'last worked ' + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  function labTitle() { return (document.title || 'Digital lab').replace(/\s+/g, ' ').trim(); }

  var picker = null;
  function showPicker() {
    document.documentElement.classList.add('dl-picking');
    if (!picker) {
      picker = document.createElement('div');
      picker.id = 'dl-picker';
      picker.setAttribute('role', 'dialog');
      picker.setAttribute('aria-modal', 'true');
      picker.setAttribute('aria-labelledby', 'dl-h');
      document.body.appendChild(picker);
    }
    render();
  }
  function hidePicker() {
    document.documentElement.classList.remove('dl-picking');
    if (picker) { picker.remove(); picker = null; }
    showChip();
    setTimeout(prefillName, 400);
  }

  function render(confirmId) {
    var p = loadProfiles().sort(function (a, b) { return (b.last || 0) - (a.last || 0); });
    var list = p.map(function (s) {
      if (s.id === confirmId) {
        return '<li><div class="dl-confirm">Delete ' + esc(s.name) + '’s saved work on this device?' +
          '<button type="button" class="dl-yes" data-wipe="' + esc(s.id) + '">Delete</button>' +
          '<button type="button" class="dl-no" data-keep="1">Keep</button></div></li>';
      }
      return '<li><button type="button" class="dl-who" data-pick="' + esc(s.id) + '"><b>' + esc(s.name) + '</b><span>' + when(s.last) + '</span></button>' +
        '<button type="button" class="dl-x" data-ask="' + esc(s.id) + '" aria-label="Delete saved work for ' + esc(s.name) + '">Delete</button></li>';
    }).join('');
    var canCancel = !!(active && !needPicker);
    picker.innerHTML =
      '<div class="dl-card">' +
      '<div class="dl-lab">' + esc(labTitle()) + '</div>' +
      '<h2 id="dl-h">Who’s working on this lab?</h2>' +
      (p.length ? '<p class="dl-sub">Tap your name to pick up where you left off.</p><ul>' + list + '</ul>'
                : '<p class="dl-sub">Type your name to start. Your work saves as you go.</p>') +
      '<form autocomplete="off"><input id="dl-name" maxlength="60" placeholder="' + (p.length ? 'New student: first and last name' : 'First and last name') + '" aria-label="First and last name">' +
      '<button class="dl-go" type="submit">Start</button></form>' +
      '<p class="dl-err" id="dl-err" aria-live="polite"></p>' +
      (canCancel ? '<button type="button" class="dl-cancel" data-cancel="1">Back to the lab</button>' : '') +
      '<p class="dl-note">Your work is saved only on this device and browser. Finish and download your PDF before you switch devices.</p>' +
      '</div>';
    var input = picker.querySelector('#dl-name');
    if (!p.length) setTimeout(function () { try { input.focus(); } catch (e) {} }, 50);
  }

  function addStudent(name) {
    name = name.replace(/\s+/g, ' ').trim();
    var err = picker.querySelector('#dl-err');
    if (name.length < 2) { err.textContent = 'Type your first and last name.'; return; }
    var p = loadProfiles();
    var same = p.filter(function (s) { return s.name.toLowerCase() === name.toLowerCase(); })[0];
    if (same) { choose(same.id); return; }
    var id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    p.push({ id: id, name: name, last: 0, fresh: 1 });
    saveProfiles(p);
    choose(id);
  }

  document.addEventListener('click', function (e) {
    if (!picker || !picker.contains(e.target)) return;
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pick) choose(b.dataset.pick);
    else if (b.dataset.ask) render(b.dataset.ask);
    else if (b.dataset.keep) render();
    else if (b.dataset.wipe) {
      var id = b.dataset.wipe;
      wipe(id);
      if (id === active) { active = null; prefix = 'dl-p:_none:'; needPicker = true; if (SS) rawRemove.call(SS, K_CHOSEN); location.reload(); return; }
      render();
    } else if (b.dataset.cancel) hidePicker();
  });
  document.addEventListener('submit', function (e) {
    if (!picker || !picker.contains(e.target)) return;
    e.preventDefault();
    addStudent(picker.querySelector('#dl-name').value);
  });

  function showChip() {
    if (!active || document.getElementById('dl-chip')) return;
    var s = loadProfiles().filter(function (x) { return x.id === active; })[0];
    if (!s) return;
    var chip = document.createElement('div');
    chip.id = 'dl-chip';
    chip.innerHTML = '<span>Working as ' + esc(s.name) + '</span><button type="button">Switch</button>';
    chip.querySelector('button').addEventListener('click', function () {
      chip.remove();
      needPicker = false;
      showPicker();
    });
    document.body.appendChild(chip);
  }

  /* For a brand-new student, copy their name into the lab's own name box. */
  function prefillName() {
    var p = loadProfiles(), s = null, i;
    for (i = 0; i < p.length; i++) if (p[i].id === active) s = p[i];
    if (!s || !s.fresh) return;
    var box = document.querySelector('input[placeholder="First and last name"]');
    if (!box) {
      var labels = document.querySelectorAll('label');
      for (i = 0; i < labels.length && !box; i++) {
        if (/^\s*(student\s+)?name\b/i.test(labels[i].textContent)) box = labels[i].querySelector('input[type=text],input:not([type])') || (labels[i].htmlFor && document.getElementById(labels[i].htmlFor));
      }
    }
    if (box && !box.value) {
      box.value = s.name;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.dispatchEvent(new Event('change', { bubbles: true }));
    }
    s.fresh = 0;
    saveProfiles(p);
  }

  function start() {
    if (needPicker) showPicker();
    else { showChip(); setTimeout(prefillName, 400); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
